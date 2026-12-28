"""Checks Clerk session tokens and limits how often each user can call the API."""

import base64
import os
import time
from collections import defaultdict, deque
from threading import Lock
from typing import Annotated

import jwt
from dotenv import load_dotenv
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .catalog import BASE_DIR

load_dotenv(BASE_DIR / ".env")

REQUESTS_PER_MINUTE = 60


def clerk_issuer(publishable_key: str) -> str:
    """A publishable key is "pk_test_" or "pk_live_" plus the encoded Clerk domain."""
    encoded = publishable_key.strip().split("_", 2)[-1]
    try:
        domain = base64.b64decode(encoded + "=" * (-len(encoded) % 4)).decode()
    except ValueError:
        domain = ""
    if not publishable_key.startswith("pk_") or not domain.endswith("$"):
        raise RuntimeError("CLERK_PUBLISHABLE_KEY is missing or not valid. See .env.example.")
    return f"https://{domain[:-1]}"


ISSUER = clerk_issuer(os.environ.get("CLERK_PUBLISHABLE_KEY", ""))
jwks_client = jwt.PyJWKClient(f"{ISSUER}/.well-known/jwks.json", timeout=10)


class RateLimiter:
    """Counts requests in memory, so the limit applies to one running instance."""

    def __init__(self, limit: int, seconds: float = 60):
        self.limit = limit
        self.seconds = seconds
        self._calls: dict[str, deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def allow(self, user_id: str) -> bool:
        now = time.monotonic()
        with self._lock:
            calls = self._calls[user_id]
            while calls and calls[0] <= now - self.seconds:
                calls.popleft()
            if len(calls) >= self.limit:
                return False
            calls.append(now)
            return True

    def reset(self) -> None:
        with self._lock:
            self._calls.clear()


rate_limiter = RateLimiter(REQUESTS_PER_MINUTE)
bearer = HTTPBearer(auto_error=False)


def require_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> str:
    """Return the ID of the signed-in user, or stop the request."""
    if credentials is None:
        raise HTTPException(status_code=401, detail="Sign in required")
    token = credentials.credentials
    try:
        claims = jwt.decode(
            token,
            jwks_client.get_signing_key_from_jwt(token).key,
            algorithms=["RS256"],
            issuer=ISSUER,
            leeway=5,
            options={"require": ["exp", "iss", "sub"], "verify_aud": False},
        )
    except jwt.PyJWKClientConnectionError as error:
        raise HTTPException(status_code=503, detail="Could not check your sign-in") from error
    except jwt.PyJWTError as error:
        raise HTTPException(status_code=401, detail="Sign in required") from error

    user_id = claims["sub"]
    if not rate_limiter.allow(user_id):
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Try again in a minute.",
            headers={"Retry-After": "60"},
        )
    return user_id
