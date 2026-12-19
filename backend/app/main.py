from contextlib import asynccontextmanager

from fastapi import BackgroundTasks, Depends, FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware

from .config import Settings
from .push import SYNC_BODY, SYNC_TITLE, fcm_sender_from_settings, notify_best_effort
from .schemas import OfficeCheckInIn, PushTokenIn, VaultPush
from .security import require_token, validate_ciphertext
from .store import PrismaStore


def create_app(store=None, push_sender=None, settings: Settings | None = None) -> FastAPI:
    config = settings or Settings.from_env()
    vault_store = store if store is not None else PrismaStore(config.database_url)
    sender = push_sender if push_sender is not None else fcm_sender_from_settings(config)

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        connect = getattr(vault_store, "connect", None)
        if connect is not None:
            await connect()
        try:
            yield
        finally:
            disconnect = getattr(vault_store, "disconnect", None)
            if disconnect is not None:
                await disconnect()

    app = FastAPI(title="Ovisphere sync API", version="1.0.0", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=list(config.cors_origins),
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    @app.get("/health")
    async def health() -> dict:
        return {"status": "ok"}

    @app.post("/v1/sync/register")
    async def register(auth_hash: str = Depends(require_token)) -> dict:
        space, created = await vault_store.create_or_get_space(auth_hash)
        return {
            "created": created,
            "revision": space.revision,
            "hasVault": space.ciphertext is not None,
        }

    @app.get("/v1/sync/vault")
    async def pull_vault(auth_hash: str = Depends(require_token)) -> dict:
        space = await vault_store.get_space(auth_hash)
        if space is None or space.ciphertext is None:
            raise HTTPException(status_code=404, detail={"code": "NOT_FOUND"})
        return {
            "revision": space.revision,
            "ciphertext": space.ciphertext,
            "updatedAt": space.updated_at.isoformat(),
        }

    @app.put("/v1/sync/vault")
    async def push_vault(
        payload: VaultPush,
        background: BackgroundTasks,
        auth_hash: str = Depends(require_token),
    ) -> dict:
        try:
            validate_ciphertext(payload.ciphertext, config.max_ciphertext_chars)
        except ValueError:
            raise HTTPException(status_code=422, detail={"code": "INVALID_VAULT"})
        space = await vault_store.get_space(auth_hash)
        if space is None:
            raise HTTPException(status_code=404, detail={"code": "NOT_REGISTERED"})
        if payload.baseRevision != space.revision:
            raise HTTPException(
                status_code=409, detail={"code": "CONFLICT", "revision": space.revision}
            )
        updated = await vault_store.update_vault(auth_hash, payload.baseRevision, payload.ciphertext)
        if updated is None:
            latest = await vault_store.get_space(auth_hash)
            if latest is None:
                raise HTTPException(status_code=404, detail={"code": "NOT_REGISTERED"})
            raise HTTPException(
                status_code=409, detail={"code": "CONFLICT", "revision": latest.revision}
            )
        tokens = await vault_store.list_devices(auth_hash)
        if tokens and sender.configured and payload.senderToken:
            tokens = [t for t in tokens if t != payload.senderToken]
        if tokens and sender.configured:
            background.add_task(notify_best_effort, sender, tokens, SYNC_TITLE, SYNC_BODY, {"type": "sync"})
        return {"revision": updated.revision, "updatedAt": updated.updated_at.isoformat()}

    @app.delete("/v1/sync/vault", status_code=204)
    async def delete_vault(auth_hash: str = Depends(require_token)) -> Response:
        await vault_store.delete_space(auth_hash)
        return Response(status_code=204)

    @app.post("/v1/office/checkins", status_code=201)
    async def office_checkin(payload: OfficeCheckInIn) -> dict:
        # Anonymous pulse: no token, no IP, no text. Only two numbers are stored.
        await vault_store.add_office_checkin(payload.orgId, payload.mood, payload.stress)
        return {"accepted": True}

    @app.get("/v1/office/{org_id}/aggregate")
    async def office_aggregate(org_id: str) -> dict:
        if not org_id or len(org_id) > 40 or not all(c.isalnum() or c == "-" for c in org_id):
            raise HTTPException(status_code=422, detail={"code": "INVALID_ORG"})
        summary = await vault_store.office_aggregate(org_id, config.k_anonymity)
        if summary is None:
            # Small groups are suppressed so no one can infer a single person.
            return {"orgId": org_id, "suppressed": True, "k": config.k_anonymity, "count": None,
                    "avgMood": None, "avgStress": None}
        return {"orgId": org_id, "suppressed": False, "k": config.k_anonymity, **summary}

    @app.put("/v1/sync/push-tokens", status_code=204)
    async def put_push_token(payload: PushTokenIn, auth_hash: str = Depends(require_token)) -> Response:
        ok = await vault_store.put_device(auth_hash, payload.token, payload.platform)
        if not ok:
            raise HTTPException(status_code=404, detail={"code": "NOT_REGISTERED"})
        return Response(status_code=204)

    return app


app = create_app()
