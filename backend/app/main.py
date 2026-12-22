from contextlib import asynccontextmanager

from fastapi import BackgroundTasks, Depends, FastAPI, Header, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from starlette.concurrency import run_in_threadpool

from .ai_helper import TOPICS, ask_helper
from .ai_retriever import build_semantic_retriever
from .config import Settings
from .lab_scanner import InvalidImage, OcrFailed, OcrUnavailable, default_ocr_engine, scan_lab_report
from .push import SYNC_BODY, SYNC_TITLE, fcm_sender_from_settings, notify_best_effort
from .moderation import screen_post_text
from .ratelimit import MemoryRateLimitStore, PrismaRateLimitStore, RateLimiter
from .schemas import AiAskIn, CommunityPostIn, LabScanIn, ModerationIn, OfficeCheckInIn, PushTokenIn, VaultPush
from .security import require_token, validate_ciphertext
from .store import PrismaStore


# Sentinel: auto-detect PaddleOCR when the caller does not pass an engine.
_DEFAULT_ENGINE = object()


def create_app(
    store=None,
    push_sender=None,
    settings: Settings | None = None,
    rate_limit_store=None,
    semantic_retriever=None,
    ocr_engine=_DEFAULT_ENGINE,
) -> FastAPI:
    config = settings or Settings.from_env()
    # Optional LlamaIndex + ChromaDB retriever. None means keyword only.
    active_retriever = semantic_retriever
    if active_retriever is None:
        active_retriever = build_semantic_retriever(config.ai_retriever, TOPICS)
    # Optional PaddleOCR engine. None means the lab scan endpoint returns 503.
    lab_engine = default_ocr_engine() if ocr_engine is _DEFAULT_ENGINE else ocr_engine
    using_prisma = store is None
    vault_store = store if store is not None else PrismaStore(config.database_url)
    sender = push_sender if push_sender is not None else fcm_sender_from_settings(config)
    if rate_limit_store is None:
        # Production workers share counters in PostgreSQL. Tests and local
        # in-memory runs keep a process-local store unless they pass one.
        rate_limit_store = PrismaRateLimitStore(vault_store) if using_prisma else MemoryRateLimitStore()
    limiter = RateLimiter(config.rate_limit_window_seconds, store=rate_limit_store)

    def request_identity(request: Request) -> str:
        # The nearest proxy appends the client address as the last X-Forwarded-For entry.
        forwarded = request.headers.get("x-forwarded-for", "")
        if forwarded.strip():
            return forwarded.split(",")[-1].strip()
        return request.client.host if request.client else "unknown"

    async def check_limit(request: Request, bucket: str, limit: int, identity: str | None = None) -> None:
        who = identity or request_identity(request)
        allowed, retry_after = await limiter.hit(f"{bucket}:{who}", limit)
        if not allowed:
            raise HTTPException(
                status_code=429,
                detail={"code": "RATE_LIMITED"},
                headers={"Retry-After": str(retry_after)},
            )

    async def sync_auth(request: Request, authorization: str | None = Header(default=None)) -> str:
        # Cap bad-token floods by client address before checking the bearer token.
        await check_limit(request, "sync-ip", config.sync_ip_rate_limit)
        return require_token(authorization)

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
    async def register(request: Request, auth_hash: str = Depends(sync_auth)) -> dict:
        await check_limit(request, "sync", config.sync_rate_limit, identity=auth_hash)
        space, created = await vault_store.create_or_get_space(auth_hash)
        return {
            "created": created,
            "revision": space.revision,
            "hasVault": space.ciphertext is not None,
        }

    @app.get("/v1/sync/vault")
    async def pull_vault(request: Request, auth_hash: str = Depends(sync_auth)) -> dict:
        await check_limit(request, "sync", config.sync_rate_limit, identity=auth_hash)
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
        request: Request,
        payload: VaultPush,
        background: BackgroundTasks,
        auth_hash: str = Depends(sync_auth),
    ) -> dict:
        await check_limit(request, "sync", config.sync_rate_limit, identity=auth_hash)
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
    async def delete_vault(request: Request, auth_hash: str = Depends(sync_auth)) -> Response:
        await check_limit(request, "sync", config.sync_rate_limit, identity=auth_hash)
        await vault_store.delete_space(auth_hash)
        return Response(status_code=204)

    @app.post("/v1/office/checkins", status_code=201)
    async def office_checkin(request: Request, payload: OfficeCheckInIn) -> dict:
        await check_limit(request, "office-write", config.office_rate_limit)
        # Anonymous pulse: no token, no IP, no text. Only two numbers are stored.
        await vault_store.add_office_checkin(payload.orgId, payload.mood, payload.stress)
        return {"accepted": True}

    @app.get("/v1/office/{org_id}/aggregate")
    async def office_aggregate(request: Request, org_id: str) -> dict:
        await check_limit(request, "office-read", config.office_rate_limit)
        if not org_id or len(org_id) > 40 or not all(c.isalnum() or c == "-" for c in org_id):
            raise HTTPException(status_code=422, detail={"code": "INVALID_ORG"})
        summary = await vault_store.office_aggregate(org_id, config.k_anonymity)
        if summary is None:
            # Small groups are suppressed so no one can infer a single person.
            return {"orgId": org_id, "suppressed": True, "k": config.k_anonymity, "count": None,
                    "avgMood": None, "avgStress": None}
        return {"orgId": org_id, "suppressed": False, "k": config.k_anonymity, **summary}

    def valid_circle(circle_id: str) -> bool:
        return 3 <= len(circle_id) <= 40 and all(c.isalnum() or c == "-" for c in circle_id)

    @app.post("/v1/community/posts", status_code=201)
    async def create_community_post(request: Request, payload: CommunityPostIn) -> dict:
        await check_limit(request, "community-post", config.community_post_rate_limit)
        # The age gate is enforced on the server: this space is for adults 18+ only.
        allowed, reason = screen_post_text(payload.text)
        if not allowed:
            raise HTTPException(status_code=422, detail={"code": "BLOCKED", "reason": reason})
        post = await vault_store.add_community_post(payload.circleId, payload.text.strip())
        # Pre-moderation: every new post waits for a human moderator before it is shown.
        return {"id": post["id"], "status": "pending"}

    @app.get("/v1/community/{circle_id}/posts")
    async def list_community_posts(request: Request, circle_id: str) -> dict:
        await check_limit(request, "community-read", config.community_read_rate_limit)
        if not valid_circle(circle_id):
            raise HTTPException(status_code=422, detail={"code": "INVALID_CIRCLE"})
        posts = await vault_store.list_community_posts(circle_id)
        return {"posts": posts, "preModerated": True}

    @app.post("/v1/community/posts/{post_id}/report")
    async def report_community_post(
        request: Request,
        post_id: str,
        auth_hash: str = Depends(sync_auth),
    ) -> dict:
        await check_limit(request, "community-report", config.community_report_rate_limit, identity=auth_hash)
        post = await vault_store.report_community_post(post_id, auth_hash)
        if post is None:
            raise HTTPException(status_code=404, detail={"code": "NOT_FOUND"})
        return {
            "reported": True,
            "duplicate": bool(post.get("duplicate", False)),
            "reports": int(post.get("reports", 0)),
        }

    @app.post("/v1/community/moderate/{post_id}")
    async def moderate_community_post(
        post_id: str,
        payload: ModerationIn,
        x_moderator_token: str | None = Header(default=None, alias="X-Moderator-Token"),
    ) -> dict:
        if not config.moderator_token:
            raise HTTPException(status_code=503, detail={"code": "MODERATION_NOT_CONFIGURED"})
        if x_moderator_token != config.moderator_token:
            raise HTTPException(status_code=403, detail={"code": "FORBIDDEN"})
        post = await vault_store.moderate_community_post(post_id, payload.action)
        if post is None:
            raise HTTPException(status_code=404, detail={"code": "NOT_FOUND"})
        return {"id": post.get("id", post_id), "status": post["status"]}

    @app.post("/v1/ai/ask")
    async def ai_ask(request: Request, payload: AiAskIn) -> dict:
        # The helper gets only the question text. Personal logs are not in the schema.
        await check_limit(request, "ai-ask", config.ai_rate_limit)
        return ask_helper(payload.question, retriever=active_retriever)

    @app.post("/v1/labs/scan")
    async def lab_scan(request: Request, payload: LabScanIn) -> dict:
        # The photo is read into a draft and dropped. Nothing is stored or logged.
        await check_limit(request, "lab-scan", config.lab_scan_rate_limit)
        if lab_engine is None:
            raise HTTPException(status_code=503, detail={"code": "OCR_NOT_CONFIGURED"})
        try:
            # OCR is slow CPU work; run it in a worker thread so other requests are not blocked.
            return await run_in_threadpool(scan_lab_report, payload.imageBase64, payload.mimeType, lab_engine)
        except InvalidImage as exc:
            raise HTTPException(status_code=exc.status_code, detail={"code": exc.code})
        except OcrUnavailable:
            raise HTTPException(status_code=503, detail={"code": "OCR_NOT_CONFIGURED"})
        except OcrFailed:
            raise HTTPException(status_code=500, detail={"code": "OCR_FAILED"})

    @app.put("/v1/sync/push-tokens", status_code=204)
    async def put_push_token(request: Request, payload: PushTokenIn, auth_hash: str = Depends(sync_auth)) -> Response:
        await check_limit(request, "sync", config.sync_rate_limit, identity=auth_hash)
        ok = await vault_store.put_device(auth_hash, payload.token, payload.platform)
        if not ok:
            raise HTTPException(status_code=404, detail={"code": "NOT_REGISTERED"})
        return Response(status_code=204)

    return app


app = create_app()
