import asyncio
import os
import uuid
from dataclasses import dataclass, replace
from datetime import datetime, timezone
from typing import Protocol


@dataclass
class Space:
    id: str
    auth_hash: str
    revision: int
    ciphertext: str | None
    updated_at: datetime


class VaultStore(Protocol):
    async def create_or_get_space(self, auth_hash: str) -> tuple[Space, bool]: ...
    async def get_space(self, auth_hash: str) -> Space | None: ...
    async def update_vault(self, auth_hash: str, base_revision: int, ciphertext: str) -> Space | None: ...
    async def delete_space(self, auth_hash: str) -> None: ...
    async def put_device(self, auth_hash: str, token: str, platform: str) -> bool: ...
    async def list_devices(self, auth_hash: str) -> list[str]: ...
    async def add_office_checkin(self, org_id: str, mood: int, stress: int) -> None: ...
    async def office_aggregate(self, org_id: str, k: int) -> dict | None: ...
    async def add_community_post(self, circle_id: str, text: str) -> dict: ...
    async def list_community_posts(self, circle_id: str) -> list[dict]: ...
    async def moderate_community_post(self, post_id: str, action: str) -> dict | None: ...
    async def report_community_post(self, post_id: str, reporter_hash: str) -> dict | None: ...


def _now() -> datetime:
    return datetime.now(timezone.utc)


class InMemoryStore:
    """Small store for tests and local runs without a database."""

    def __init__(self) -> None:
        self._spaces: dict[str, Space] = {}
        self._devices: dict[str, dict[str, str]] = {}
        self._office: dict[str, list[tuple[int, int]]] = {}
        self._posts: dict[str, dict] = {}
        self._reports: dict[str, set[str]] = {}
        self._lock = asyncio.Lock()

    async def create_or_get_space(self, auth_hash: str) -> tuple[Space, bool]:
        async with self._lock:
            existing = self._spaces.get(auth_hash)
            if existing is not None:
                return existing, False
            space = Space(
                id=uuid.uuid4().hex,
                auth_hash=auth_hash,
                revision=0,
                ciphertext=None,
                updated_at=_now(),
            )
            self._spaces[auth_hash] = space
            self._devices[auth_hash] = {}
            return space, True

    async def get_space(self, auth_hash: str) -> Space | None:
        return self._spaces.get(auth_hash)

    async def update_vault(self, auth_hash: str, base_revision: int, ciphertext: str) -> Space | None:
        async with self._lock:
            space = self._spaces.get(auth_hash)
            if space is None or space.revision != base_revision:
                return None
            updated = replace(space, revision=base_revision + 1, ciphertext=ciphertext, updated_at=_now())
            self._spaces[auth_hash] = updated
            return updated

    async def delete_space(self, auth_hash: str) -> None:
        async with self._lock:
            self._devices.pop(auth_hash, None)
            self._spaces.pop(auth_hash, None)

    async def put_device(self, auth_hash: str, token: str, platform: str) -> bool:
        async with self._lock:
            if auth_hash not in self._spaces:
                return False
            for other_hash, tokens in self._devices.items():
                if other_hash != auth_hash:
                    tokens.pop(token, None)
            self._devices.setdefault(auth_hash, {})[token] = platform
            return True

    async def list_devices(self, auth_hash: str) -> list[str]:
        return list(self._devices.get(auth_hash, {}).keys())

    async def add_office_checkin(self, org_id: str, mood: int, stress: int) -> None:
        async with self._lock:
            self._office.setdefault(org_id, []).append((mood, stress))

    async def office_aggregate(self, org_id: str, k: int) -> dict | None:
        async with self._lock:
            rows = list(self._office.get(org_id, []))
        if len(rows) < k:
            return None
        count = len(rows)
        return {
            "count": count,
            "avgMood": round(sum(m for m, _ in rows) / count, 1),
            "avgStress": round(sum(s for _, s in rows) / count, 1),
        }

    async def add_community_post(self, circle_id: str, text: str) -> dict:
        async with self._lock:
            post = {
                "id": uuid.uuid4().hex,
                "circleId": circle_id,
                "text": text,
                "status": "pending",
                "reports": 0,
                "createdAt": _now().isoformat(),
            }
            self._posts[post["id"]] = post
            self._reports[post["id"]] = set()
            return post

    async def list_community_posts(self, circle_id: str) -> list[dict]:
        async with self._lock:
            posts = [p for p in self._posts.values() if p["circleId"] == circle_id and p["status"] == "approved"]
        posts.sort(key=lambda p: p["createdAt"], reverse=True)
        return [{"id": p["id"], "text": p["text"], "createdAt": p["createdAt"]} for p in posts[:20]]

    async def moderate_community_post(self, post_id: str, action: str) -> dict | None:
        async with self._lock:
            post = self._posts.get(post_id)
            if post is None:
                return None
            post["status"] = "approved" if action == "approve" else "rejected"
            return post

    async def report_community_post(self, post_id: str, reporter_hash: str) -> dict | None:
        async with self._lock:
            post = self._posts.get(post_id)
            if post is None:
                return None
            seen = self._reports.setdefault(post_id, set())
            if reporter_hash in seen:
                return {"id": post_id, "reports": post["reports"], "duplicate": True, "status": post["status"]}
            seen.add(reporter_hash)
            post["reports"] += 1
            if post["reports"] >= 3:
                post["status"] = "hidden"
            return {"id": post_id, "reports": post["reports"], "duplicate": False, "status": post["status"]}


class PrismaStore:
    """PostgreSQL store through Prisma. Used with Supabase in production."""

    def __init__(self, database_url: str = "") -> None:
        self._database_url = database_url or os.environ.get("DATABASE_URL", "")
        self._db = None

    async def connect(self) -> None:
        if not self._database_url:
            raise RuntimeError("DATABASE_URL is not set")
        os.environ.setdefault("DATABASE_URL", self._database_url)
        from prisma import Prisma

        self._db = Prisma()
        await self._db.connect()

    async def disconnect(self) -> None:
        if self._db is not None:
            await self._db.disconnect()
            self._db = None

    async def query_raw(self, query: str, *args):
        """Runs raw SQL for shared counters such as rate limits."""
        return await self._db.query_raw(query, *args)

    @staticmethod
    def _to_space(row) -> Space:
        return Space(
            id=row.id,
            auth_hash=row.authHash,
            revision=row.revision,
            ciphertext=row.ciphertext,
            updated_at=row.updatedAt,
        )

    async def create_or_get_space(self, auth_hash: str) -> tuple[Space, bool]:
        existing = await self._db.syncspace.find_unique(where={"authHash": auth_hash})
        if existing is not None:
            return self._to_space(existing), False
        try:
            row = await self._db.syncspace.create(data={"authHash": auth_hash, "revision": 0})
            return self._to_space(row), True
        except Exception:
            # Another request created the same space at the same time.
            existing = await self._db.syncspace.find_unique(where={"authHash": auth_hash})
            if existing is None:
                raise
            return self._to_space(existing), False

    async def get_space(self, auth_hash: str) -> Space | None:
        row = await self._db.syncspace.find_unique(where={"authHash": auth_hash})
        return self._to_space(row) if row is not None else None

    async def update_vault(self, auth_hash: str, base_revision: int, ciphertext: str) -> Space | None:
        count = await self._db.syncspace.update_many(
            where={"authHash": auth_hash, "revision": base_revision},
            data={"ciphertext": ciphertext, "revision": base_revision + 1},
        )
        if count == 0:
            return None
        return await self.get_space(auth_hash)

    async def delete_space(self, auth_hash: str) -> None:
        await self._db.syncspace.delete_many(where={"authHash": auth_hash})

    async def put_device(self, auth_hash: str, token: str, platform: str) -> bool:
        space = await self._db.syncspace.find_unique(where={"authHash": auth_hash})
        if space is None:
            return False
        await self._db.pushdevice.upsert(
            where={"token": token},
            data={
                "create": {"spaceId": space.id, "token": token, "platform": platform},
                "update": {"spaceId": space.id, "platform": platform},
            },
        )
        return True

    async def list_devices(self, auth_hash: str) -> list[str]:
        space = await self._db.syncspace.find_unique(where={"authHash": auth_hash})
        if space is None:
            return []
        rows = await self._db.pushdevice.find_many(where={"spaceId": space.id})
        return [row.token for row in rows]

    async def add_office_checkin(self, org_id: str, mood: int, stress: int) -> None:
        await self._db.officecheckin.create(data={"orgId": org_id, "mood": mood, "stress": stress})

    async def office_aggregate(self, org_id: str, k: int) -> dict | None:
        rows = await self._db.officecheckin.find_many(where={"orgId": org_id})
        if len(rows) < k:
            return None
        count = len(rows)
        return {
            "count": count,
            "avgMood": round(sum(r.mood for r in rows) / count, 1),
            "avgStress": round(sum(r.stress for r in rows) / count, 1),
        }

    async def add_community_post(self, circle_id: str, text: str) -> dict:
        row = await self._db.communitypost.create(
            data={"circleId": circle_id, "text": text, "status": "pending"}
        )
        return {"id": row.id, "status": row.status}

    async def list_community_posts(self, circle_id: str) -> list[dict]:
        rows = await self._db.communitypost.find_many(
            where={"circleId": circle_id, "status": "approved"}, order={"createdAt": "desc"}, take=20
        )
        return [{"id": r.id, "text": r.text, "createdAt": r.createdAt.isoformat()} for r in rows]

    async def moderate_community_post(self, post_id: str, action: str) -> dict | None:
        status = "approved" if action == "approve" else "rejected"
        count = await self._db.communitypost.update_many(
            where={"id": post_id}, data={"status": status}
        )
        return {"id": post_id, "status": status} if count else None

    async def report_community_post(self, post_id: str, reporter_hash: str) -> dict | None:
        row = await self._db.communitypost.find_unique(where={"id": post_id})
        if row is None:
            return None
        try:
            await self._db.communityreport.create(data={"postId": post_id, "reporterHash": reporter_hash})
        except Exception:
            # A unique (postId, reporterHash) row means this reporter is counted once.
            duplicate = await self._db.communityreport.find_unique(
                where={"postId_reporterHash": {"postId": post_id, "reporterHash": reporter_hash}}
            )
            if duplicate is not None:
                return {"id": post_id, "reports": row.reports, "duplicate": True, "status": row.status}
            raise
        reports = row.reports + 1
        status = "hidden" if reports >= 3 else row.status
        await self._db.communitypost.update_many(where={"id": post_id}, data={"reports": reports, "status": status})
        return {"id": post_id, "reports": reports, "duplicate": False, "status": status}
