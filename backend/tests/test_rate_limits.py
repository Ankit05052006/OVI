from conftest import OTHER_TOKEN, FakeSender, auth
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.ratelimit import RateLimiter
from app.store import InMemoryStore


def make_client(**overrides):
    app = create_app(
        store=InMemoryStore(),
        push_sender=FakeSender(configured=False),
        settings=Settings(**overrides),
    )
    return TestClient(app)


def test_rate_limiter_window_resets():
    now = [0.0]
    limiter = RateLimiter(window_seconds=60, clock=lambda: now[0])
    assert limiter.hit("key", 2) == (True, 0)
    assert limiter.hit("key", 2) == (True, 0)
    allowed, retry_after = limiter.hit("key", 2)
    assert allowed is False
    assert retry_after > 0
    now[0] = 61.0
    assert limiter.hit("key", 2) == (True, 0)


def test_anonymous_community_post_is_rate_limited():
    with make_client(community_post_rate_limit=2) as client:
        payload = {"circleId": "pcos-circle", "text": "A gentle note for the group.", "ageGate": "adult"}
        assert client.post("/v1/community/posts", json=payload).status_code == 201
        assert client.post("/v1/community/posts", json=payload).status_code == 201
        blocked = client.post("/v1/community/posts", json=payload)
        assert blocked.status_code == 429
        assert blocked.json()["detail"] == {"code": "RATE_LIMITED"}
        assert int(blocked.headers["Retry-After"]) >= 1


def test_anonymous_reads_and_office_endpoints_are_rate_limited():
    with make_client(office_rate_limit=2, community_read_rate_limit=2) as client:
        checkin = {"orgId": "acme", "mood": 3, "stress": 3}
        assert client.post("/v1/office/checkins", json=checkin).status_code == 201
        assert client.post("/v1/office/checkins", json=checkin).status_code == 201
        assert client.post("/v1/office/checkins", json=checkin).status_code == 429

        assert client.get("/v1/office/acme/aggregate").status_code == 200
        assert client.get("/v1/office/acme/aggregate").status_code == 200
        assert client.get("/v1/office/acme/aggregate").status_code == 429

        assert client.get("/v1/community/pcos-circle/posts").status_code == 200
        assert client.get("/v1/community/pcos-circle/posts").status_code == 200
        assert client.get("/v1/community/pcos-circle/posts").status_code == 429


def test_sync_routes_are_rate_limited_per_token_and_by_ip():
    with make_client(sync_rate_limit=3, sync_ip_rate_limit=100) as client:
        for _ in range(3):
            assert client.post("/v1/sync/register", headers=auth()).status_code == 200
        blocked = client.post("/v1/sync/register", headers=auth())
        assert blocked.status_code == 429
        assert blocked.json()["detail"] == {"code": "RATE_LIMITED"}
        # Another bearer token has its own bucket.
        assert client.post("/v1/sync/register", headers=auth(OTHER_TOKEN)).status_code == 200

    with make_client(sync_ip_rate_limit=2) as client:
        # Bad tokens are capped by client address before the token check.
        assert client.get("/v1/sync/vault", headers=auth("zz" * 32)).status_code == 401
        assert client.get("/v1/sync/vault", headers=auth("zz" * 32)).status_code == 401
        assert client.get("/v1/sync/vault", headers=auth("zz" * 32)).status_code == 429
