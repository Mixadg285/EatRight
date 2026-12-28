import base64
import os
import time
from types import SimpleNamespace

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa

# Set before the app is imported: it stops at startup without a key.
os.environ["CLERK_PUBLISHABLE_KEY"] = (
    "pk_test_" + base64.b64encode(b"test.clerk.accounts.dev$").decode()
)

from app import auth  # noqa: E402

SIGNING_KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)


@pytest.fixture
def make_token():
    def make(key=SIGNING_KEY, **changes):
        now = int(time.time())
        claims = {"sub": "user_1", "iss": auth.ISSUER, "iat": now, "exp": now + 60, **changes}
        return jwt.encode(claims, key, algorithm="RS256")

    return make


@pytest.fixture(autouse=True)
def fake_clerk(monkeypatch):
    """Check tokens against the test key instead of downloading Clerk's."""
    monkeypatch.setattr(
        auth.jwks_client,
        "get_signing_key_from_jwt",
        lambda token: SimpleNamespace(key=SIGNING_KEY.public_key()),
    )
    auth.rate_limiter.reset()
