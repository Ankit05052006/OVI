import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    database_url: str = ""
    cors_origins: tuple[str, ...] = ("*",)
    fcm_project_id: str = ""
    fcm_service_account_json: str = ""
    fcm_service_account_file: str = ""
    max_ciphertext_chars: int = 512_000
    k_anonymity: int = 5
    moderator_token: str = ""

    @classmethod
    def from_env(cls) -> "Settings":
        origins = os.environ.get("CORS_ORIGINS", "*")
        return cls(
            database_url=os.environ.get("DATABASE_URL", ""),
            cors_origins=tuple(item.strip() for item in origins.split(",") if item.strip()) or ("*",),
            fcm_project_id=os.environ.get("FCM_PROJECT_ID", ""),
            fcm_service_account_json=os.environ.get("FCM_SERVICE_ACCOUNT_JSON", ""),
            fcm_service_account_file=os.environ.get("FCM_SERVICE_ACCOUNT_FILE", ""),
            k_anonymity=max(3, int(os.environ.get("OFFICE_K_ANONYMITY", "5"))),
            moderator_token=os.environ.get("MODERATOR_TOKEN", ""),
        )
