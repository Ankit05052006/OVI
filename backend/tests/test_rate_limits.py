import asyncio
from datetime import datetime, timedelta, timezone

from conftest import OTHER_TOKEN, FakeSender, auth
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.ratelimit import (
    RATE_LIMIT_SQL,
    MemoryRateLimitStore,
    PrismaRateLimitStore,
    RateLimiter,
)
from app.store import InMemoryStore


def make_client(shared_store=None, **overrides):
    app = create_app(
        store=InMemoryStore(),
        push_sender=FakeSender(configured=False),
        settings=Settings(**overrides),
        rate_limit_store=shared_store,
    )
    return TestClient(app)


class FakePrismaDb:
    """Small stand-in for the Postgres table used by PrismaRateLimitStore."""

    def __init__(self, now):
        self.now = now
        self.rows = {}
        self.calls = []

    async def query_raw(self, query, *args):
        self.calls.append((query, args))
        key, window = args
        cutoff = self.now - timedelta(seconds=window)
        row = self.rows.get(key)
        if row is None or row["windowStart"] <= cutoff:
            row = {"hits": 1, "windowStart": self.now}
        else:
            row = {"hits": row["hits"] + 1, "windowStart": row["windowStart"]}
        self.rows[key] = row
        return [row]


def test_rate_limiter_window_resets():
    now = [0.0]
    limiter = RateLimiter(window_seconds=60, store=MemoryRateLimitStore(clock=lambda: now[0]))

    async def scenario():
        assert await limiter.hit("key", 2) == (True, 0)
        assert await limiter.hit("key", 2) == (True, 0)
        allowed, retry_after = await limiter.hit("key", 2)
        assert allowed is False
        assert retry_after > 0
        now[0] = 61.0
        assert await limiter.hit("key", 2) == (True, 0)

    asyncio.run(scenario())


def test_shared_store_enforces_limit_across_workers():
    shared = MemoryRateLimitStore()
    payload = {"circleId": "pcos-circle", "text": "A gentle note for the group.", "ageGate": "adult"}
    with make_client(shared, community_post_rate_limit=2) as worker_a, make_client(
        shared, community_post_rate_limit=2
    ) as worker_b:
        assert worker_a.post("/v1/community/posts", json=payload).status_code == 201
        assert worker_b.post("/v1/community/posts", json=payload).status_code == 201
        blocked = worker_a.post("/v1/community/posts", json=payload)
        assert blocked.status_code == 429
        assert blocked.json()["detail"] == {"code": "RATE_LIMITED"}


def test_prisma_rate_limit_store_is_shared_and_atomic():
    now = datetime(2026, 12, 21, 12, 0, 0, tzinfo=timezone.utc)
    db = FakePrismaDb(now)
    # Two workers each build their own limiter but use the same database store.
    limiter_a = RateLimiter(60, store=PrismaRateLimitStore(db, clock=lambda: now))
    limiter_b = RateLimiter(60, store=PrismaRateLimitStore(db, clock=lambda: now))

    async def scenario():
        assert await limiter_a.hit("community-post:1.2.3.4", 2) == (True, 0)
        assert await limiter_b.hit("community-post:1.2.3.4", 2) == (True, 0)
        allowed, retry_after = await limiter_a.hit("community-post:1.2.3.4", 2)
        assert allowed is False
        assert 1 <= retry_after <= 61

    asyncio.run(scenario())
    assert db.calls[0][0] == RATE_LIMIT_SQL
    assert "ON CONFLICT" in db.calls[0][0]
    assert db.calls[0][1] == ("community-post:1.2.3.4", 60)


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
