import asyncio
from datetime import datetime, timedelta, timezone

from conftest import OTHER_TOKEN, FakeSender, auth
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.ratelimit import (
    RATE_LIMIT_CLEANUP_SQL,
    RATE_LIMIT_SQL,
    MemoryRateLimitStore,
    PrismaRateLimitStore,
    RateLimiter,
    hash_rate_limit_key,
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
        self.now = now if callable(now) else (lambda: now)
        self.rows = {}
        self.calls = []

    async def query_raw(self, query, *args):
        self.calls.append((query, args))
        if query == RATE_LIMIT_CLEANUP_SQL:
            (stale_after,) = args
            cutoff = self.now() - timedelta(seconds=stale_after)
            for key in [k for k, row in self.rows.items() if row["windowStart"] <= cutoff]:
                del self.rows[key]
            return []
        key, window = args
        now = self.now()
        cutoff = now - timedelta(seconds=window)
        row = self.rows.get(key)
        if row is None or row["windowStart"] <= cutoff:
            row = {"hits": 1, "windowStart": now}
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
    assert db.calls[0][1] == (hash_rate_limit_key("community-post:1.2.3.4"), 60)


def test_prisma_rate_limit_store_stores_only_hashed_keys():
    now = datetime(2026, 12, 21, 12, 0, 0, tzinfo=timezone.utc)
    db = FakePrismaDb(now)
    store = PrismaRateLimitStore(db, clock=lambda: now)

    async def scenario():
        await store.hit("community-post:203.0.113.9", 5, 60)
        await store.hit("office-write:203.0.113.9", 5, 60)
        # The same raw key maps to the same hashed row.
        await store.hit("community-post:203.0.113.9", 5, 60)

    asyncio.run(scenario())
    assert len(db.rows) == 2
    for stored in db.rows:
        assert len(stored) == 64
        assert all(c in "0123456789abcdef" for c in stored)
        assert "203.0.113.9" not in stored
        assert stored != "community-post:203.0.113.9"
    community = db.rows[hash_rate_limit_key("community-post:203.0.113.9")]
    assert community["hits"] == 2
    for query, args in db.calls:
        if query == RATE_LIMIT_SQL:
            assert "203.0.113.9" not in args[0]


def test_prisma_rate_limit_store_deletes_stale_rows():
    now = [datetime(2026, 12, 21, 12, 0, 0, tzinfo=timezone.utc)]
    db = FakePrismaDb(lambda: now[0])
    store = PrismaRateLimitStore(
        db,
        clock=lambda: now[0],
        cleanup_interval_seconds=60,
        stale_after_seconds=120,
    )
    old_key = hash_rate_limit_key("community-post:198.51.100.1")
    fresh_key = hash_rate_limit_key("office-write:198.51.100.2")

    async def scenario():
        assert await store.hit("community-post:198.51.100.1", 5, 60) == (True, 0)
        assert old_key in db.rows
        # 30 s later: cleanup interval has not passed, so no DELETE yet.
        now[0] += timedelta(seconds=30)
        assert await store.hit("office-write:198.51.100.2", 5, 60) == (True, 0)
        assert old_key in db.rows
        cleanups = [q for q, _ in db.calls if q == RATE_LIMIT_CLEANUP_SQL]
        assert len(cleanups) == 1
        # 125 s after start (95 s since the last cleanup): stale rows are deleted.
        now[0] += timedelta(seconds=95)
        assert await store.hit("office-write:198.51.100.2", 5, 60) == (True, 0)

    asyncio.run(scenario())
    assert old_key not in db.rows
    assert fresh_key in db.rows
    cleanup_calls = [(q, args) for q, args in db.calls if q == RATE_LIMIT_CLEANUP_SQL]
    assert len(cleanup_calls) == 2
    assert cleanup_calls[-1] == (RATE_LIMIT_CLEANUP_SQL, (120,))
    # Cleanup does not run on every hit.
    assert sum(1 for q, _ in db.calls if q == RATE_LIMIT_SQL) == 3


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
