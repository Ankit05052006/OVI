import os
from dataclasses import dataclass


def _env_int(name: str, default: int, minimum: int = 1) -> int:
    raw = os.environ.get(name, "").strip()
    if not raw:
        return default
    try:
        return max(minimum, int(raw))
    except ValueError:
        return default


@dataclass(frozen=True)
class Settings:
    database_url: str = ""
    # No wildcard by default: only the production web origin is allowed unless
    # CORS_ORIGINS is set explicitly (for example for local development).
    cors_origins: tuple[str, ...] = ("https://ovisphere.pages.dev",)
    fcm_project_id: str = ""
    fcm_service_account_json: str = ""
    fcm_service_account_file: str = ""
    max_ciphertext_chars: int = 512_000
    # Small groups are suppressed below this size. The floor is 20 to protect a
    # single person in a small workplace group.
    k_anonymity: int = 20
    moderator_token: str = ""
    rate_limit_window_seconds: int = 60
    sync_ip_rate_limit: int = 120
    sync_rate_limit: int = 60
    office_rate_limit: int = 30
    community_read_rate_limit: int = 120
    community_post_rate_limit: int = 10
    community_report_rate_limit: int = 10
    ai_rate_limit: int = 20
    # "keyword" is always on. "llamaindex" or "chroma" adds the optional
    # LlamaIndex + ChromaDB retriever when backend/requirements-ai.txt is installed.
    ai_retriever: str = "keyword"
    lab_scan_rate_limit: int = 10

    @classmethod
    def from_env(cls) -> "Settings":
        origins = os.environ.get("CORS_ORIGINS", "https://ovisphere.pages.dev")
        parsed_origins = tuple(item.strip() for item in origins.split(",") if item.strip())
        if "*" in parsed_origins:
            # A wildcard origin with bearer tokens is not allowed in production.
            parsed_origins = tuple(origin for origin in parsed_origins if origin != "*")
        return cls(
            database_url=os.environ.get("DATABASE_URL", ""),
            cors_origins=parsed_origins or ("https://ovisphere.pages.dev",),
            fcm_project_id=os.environ.get("FCM_PROJECT_ID", ""),
            fcm_service_account_json=os.environ.get("FCM_SERVICE_ACCOUNT_JSON", ""),
            fcm_service_account_file=os.environ.get("FCM_SERVICE_ACCOUNT_FILE", ""),
            k_anonymity=_env_int("OFFICE_K_ANONYMITY", 20, minimum=20),
            moderator_token=os.environ.get("MODERATOR_TOKEN", ""),
            rate_limit_window_seconds=_env_int("RATE_LIMIT_WINDOW_SECONDS", 60),
            sync_ip_rate_limit=_env_int("SYNC_IP_RATE_LIMIT", 120),
            sync_rate_limit=_env_int("SYNC_RATE_LIMIT", 60),
            office_rate_limit=_env_int("OFFICE_RATE_LIMIT", 30),
            community_read_rate_limit=_env_int("COMMUNITY_READ_RATE_LIMIT", 120),
            community_post_rate_limit=_env_int("COMMUNITY_POST_RATE_LIMIT", 10),
            community_report_rate_limit=_env_int("COMMUNITY_REPORT_RATE_LIMIT", 10),
            ai_rate_limit=_env_int("AI_RATE_LIMIT", 20),
            ai_retriever=_retriever_mode(os.environ.get("AI_RETRIEVER", "")),
            lab_scan_rate_limit=_env_int("LAB_SCAN_RATE_LIMIT", 10),
        )


def _retriever_mode(raw: str) -> str:
    mode = raw.strip().lower()
    return mode if mode in ("llamaindex", "chroma") else "keyword"
