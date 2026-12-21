import threading
import time
from collections import deque


class RateLimiter:
    """In-memory sliding-window rate limiter.

    Counters live in this process only: a restart clears them, and several
    workers do not share them. Use a shared store when the API runs with more
    than one worker.
    """

    def __init__(self, window_seconds: int = 60, clock=time.monotonic) -> None:
        self._window = max(1, int(window_seconds))
        self._clock = clock
        self._hits: dict[str, deque[float]] = {}
        self._lock = threading.Lock()

    def hit(self, key: str, limit: int) -> tuple[bool, int]:
        """Records one hit for the key. Returns (allowed, retry_after_seconds)."""
        limit = max(1, int(limit))
        now = self._clock()
        cutoff = now - self._window
        with self._lock:
            bucket = self._hits.get(key)
            if bucket is None:
                bucket = deque()
                self._hits[key] = bucket
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= limit:
                retry_after = max(1, int(self._window - (now - bucket[0])) + 1)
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
