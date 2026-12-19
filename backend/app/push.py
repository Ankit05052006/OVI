import json
import logging
from dataclasses import dataclass

import httpx

from .config import Settings

log = logging.getLogger("ovisphere.push")

PUSH_SCOPE = "https://www.googleapis.com/auth/firebase.messaging"

SYNC_TITLE = "Ovisphere"
SYNC_BODY = "Your private backup was updated on another device."


def build_fcm_message(token: str, title: str, body: str, data: dict[str, str] | None = None) -> dict:
    """Builds one FCM HTTP v1 message. The push contains no health data."""
    message: dict = {"token": token, "notification": {"title": title, "body": body}}
    if data:
        message["data"] = data
    return {"message": message}


@dataclass(frozen=True)
class FcmConfig:
    project_id: str
    service_account_json: str


class FcmSender:
    def __init__(self, config: FcmConfig | None) -> None:
        self._config = config
        self._credentials = None

    @property
    def configured(self) -> bool:
        return self._config is not None

    def _access_token(self) -> str:
        from google.auth.transport.requests import Request
        from google.oauth2 import service_account

        if self._credentials is None:
            info = json.loads(self._config.service_account_json)
            self._credentials = service_account.Credentials.from_service_account_info(info, scopes=[PUSH_SCOPE])
        if not self._credentials.valid:
            self._credentials.refresh(Request())
        return self._credentials.token

    def send(self, tokens: list[str], title: str, body: str, data: dict[str, str] | None = None) -> int:
        """Sends one push per device token. Returns how many were accepted. Never raises."""
        if not self.configured or not tokens:
            return 0
        try:
            access_token = self._access_token()
        except Exception:
            log.exception("Could not get an FCM access token")
            return 0
        url = f"https://fcm.googleapis.com/v1/projects/{self._config.project_id}/messages:send"
        headers = {"Authorization": f"Bearer {access_token}"}
        sent = 0
        with httpx.Client(timeout=10) as client:
            for device_token in tokens:
                try:
                    response = client.post(
                        url,
                        headers=headers,
                        json=build_fcm_message(device_token, title, body, data),
                    )
                    response.raise_for_status()
                    sent += 1
                except Exception:
                    log.warning("FCM send failed for one device")
        return sent


def fcm_sender_from_settings(settings: Settings) -> FcmSender:
    account_json = settings.fcm_service_account_json
    if not account_json and settings.fcm_service_account_file:
        try:
            with open(settings.fcm_service_account_file, "r", encoding="utf-8") as handle:
                account_json = handle.read()
        except OSError:
            log.warning("Could not read FCM_SERVICE_ACCOUNT_FILE")
    if not settings.fcm_project_id or not account_json:
        return FcmSender(None)
    return FcmSender(FcmConfig(project_id=settings.fcm_project_id, service_account_json=account_json))


def notify_best_effort(sender, tokens: list[str], title: str, body: str, data: dict[str, str] | None = None) -> None:
    try:
        sender.send(tokens, title, body, data)
    except Exception:
        log.exception("Push notify failed")
