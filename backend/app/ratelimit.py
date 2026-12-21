import threading
import time
from collections import deque
from datetime import datetime, timezone
from typing import Protocol


class RateLimitStore(Protocol):
    async def hit(self, key: str, limit: int, window_seconds: int) -> tuple[bool, int]: ...


class MemoryRateLimitStore:
    """Sliding-window store in process memory.

    A single instance can be shared by several app instances in tests. In
    production, several workers must use PrismaRateLimitStore instead.
    """

    def __init__(self, clock=time.monotonic) -> None:
        self._clock = clock
        self._hits: dict[str, deque[float]] = {}
        self._lock = threading.Lock()

    async def hit(self, key: str, limit: int, window_seconds: int) -> tuple[bool, int]:
        limit = max(1, int(limit))
        window = max(1, int(window_seconds))
        now = self._clock()
        cutoff = now - window
        with self._lock:
            bucket = self._hits.get(key)
            if bucket is None:
                bucket = deque()
                self._hits[key] = bucket
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= limit:
                retry_after = max(1, int(window - (now - bucket[0])) + 1)
                return False, retry_after
            bucket.append(now)
            if len(self._hits) > 10_000:
                self._prune(cutoff)
            return True, 0

    def _prune(self, cutoff: float) -> None:
        stale = [key for key, bucket in self._hits.items() if not bucket or bucket[-1] <= cutoff]
        for key in stale:
            self._hits.pop(key, None)

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


RATE_LIMIT_SQL = """
INSERT INTO "RateLimitCounter" ("key", "windowStart", "hits")
VALUES ($1, CURRENT_TIMESTAMP, 1)
ON CONFLICT ("key") DO UPDATE SET
    "hits" = CASE
        WHEN "RateLimitCounter"."windowStart" <= CURRENT_TIMESTAMP - ($2 * INTERVAL '1 second')
        THEN 1
        ELSE "RateLimitCounter"."hits" + 1
    END,
    "windowStart" = CASE
        WHEN "RateLimitCounter"."windowStart" <= CURRENT_TIMESTAMP - ($2 * INTERVAL '1 second')
        THEN CURRENT_TIMESTAMP
        ELSE "RateLimitCounter"."windowStart"
    END
RETURNING "hits", "windowStart"
"""


class PrismaRateLimitStore:
    """PostgreSQL-backed fixed-window store shared by all API workers.

    One atomic INSERT ... ON CONFLICT ... RETURNING statement spends a slot, so
    two workers cannot both use the same slot.
    """

    def __init__(self, db, clock=lambda: datetime.now(timezone.utc)) -> None:
        self._db = db
        self._clock = clock

    async def hit(self, key: str, limit: int, window_seconds: int) -> tuple[bool, int]:
        limit = max(1, int(limit))
        window = max(1, int(window_seconds))
        if self._db is None:
            raise RuntimeError("Rate limit store is not connected")
        rows = await self._db.query_raw(RATE_LIMIT_SQL, key, window)
        row = rows[0]
        hits = int(row["hits"])
        if hits <= limit:
            return True, 0
        window_start = row["windowStart"]
        if isinstance(window_start, str):
            window_start = datetime.fromisoformat(window_start.replace("Z", "+00:00"))
        if window_start.tzinfo is None:
            window_start = window_start.replace(tzinfo=timezone.utc)
        elapsed = (self._clock() - window_start).total_seconds()
        retry_after = max(1, int(window - elapsed) + 1)
        return False, retry_after


class RateLimiter:
    """Applies a rate limit through a store. Several workers can share one store."""

    def __init__(self, window_seconds: int = 60, store: RateLimitStore | None = None):
        self._window = max(1, int(window_seconds))
        self._store = store or MemoryRateLimitStore()

    async def hit(self, key: str, limit: int) -> tuple[bool, int]:
        return await self._store.hit(key, limit, self._window)
