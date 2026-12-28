import time

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient

from app import auth
from app.main import app

client = TestClient(app)

PERSON = {
    "age": 22,
    "gender": "male",
    "height_cm": 175,
    "weight_kg": 60,
    "activity_level": "moderate",
    "dietary_preference": "Normal",
}


def call(token=None, path="/predict-calories"):
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    return client.post(path, json=PERSON, headers=headers)


@pytest.mark.parametrize(
    "path", ["/predict-calories", "/predict_and_recommend", "/recommend-meals"]
)
def test_every_endpoint_needs_a_signed_in_user(path):
    assert call(path=path).status_code == 401


def test_health_is_public():
    assert client.get("/health").status_code == 200


def test_a_valid_token_is_accepted(make_token):
    assert call(make_token()).status_code == 200


def test_untrustworthy_tokens_are_rejected(make_token):
    other_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    unsigned = jwt.encode(
        {"sub": "user_1", "iss": auth.ISSUER, "exp": time.time() + 60}, None, algorithm="none"
    )
    for token in (
        "not-a-token",
        unsigned,
        make_token(key=other_key),
        make_token(exp=int(time.time()) - 60),
        make_token(iss="https://other.clerk.accounts.dev"),
    ):
        assert call(token).status_code == 401


def test_an_unreachable_clerk_is_not_reported_as_signed_out(make_token, monkeypatch):
    def fail(token):
        raise jwt.PyJWKClientConnectionError("offline")

    monkeypatch.setattr(auth.jwks_client, "get_signing_key_from_jwt", fail)
    assert call(make_token()).status_code == 503


def test_each_user_has_their_own_rate_limit(make_token):
    busy = make_token(sub="busy")
    for _ in range(auth.REQUESTS_PER_MINUTE):
        assert call(busy).status_code == 200
    assert call(busy).status_code == 429
    assert call(make_token(sub="calm")).status_code == 200


def test_old_requests_stop_counting(monkeypatch):
    clock = [0.0]
    monkeypatch.setattr(auth.time, "monotonic", lambda: clock[0])
    limiter = auth.RateLimiter(limit=1)
    assert limiter.allow("user")
    assert not limiter.allow("user")
    clock[0] = 60
    assert limiter.allow("user")


@pytest.mark.parametrize("key", ["", "pk_test_", "pk_test_%%%", "sk_test_abc", "pk_test_aGVsbG8="])
def test_a_wrong_publishable_key_stops_the_app(key):
    with pytest.raises(RuntimeError):
        auth.clerk_issuer(key)
