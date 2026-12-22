import base64

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.lab_scanner import (
    MAX_IMAGE_BYTES,
    build_draft,
    decode_image,
    default_ocr_engine,
    parse_line,
)
from app.main import create_app
from app.store import InMemoryStore

from conftest import FakeSender

PNG_BYTES = b"\x89PNG\r\n\x1a\n" + b"0" * 64
JPEG_BYTES = b"\xff\xd8\xff\xe0" + b"0" * 64


def png_b64(data: bytes = PNG_BYTES) -> str:
    return base64.b64encode(data).decode("ascii")


class FakeOcrEngine:
    name = "fake-ocr"

    def __init__(self, lines=None, error=None):
        self.lines = lines if lines is not None else []
        self.error = error
        self.calls: list[bytes] = []

    def recognize(self, image_bytes: bytes):
        self.calls.append(image_bytes)
        if self.error is not None:
            raise self.error
        return self.lines


REPORT_LINES = [
    {"text": "City Diagnostics - Complete Blood Count", "confidence": 0.99},
    {"text": "Patient Name: Asha Devi", "confidence": 0.98},
    {"text": "Hemoglobin (Hb): 9.8 g/dL (12.0-15.0)", "confidence": 0.96},
    {"text": "HBA1C 6.4 % (4.0 - 5.6)", "confidence": 0.94},
    {"text": "TSH: 2.1 mIU/L (0.4-4.0)", "confidence": 0.93},
    {"text": "Vitamin D 18 ng/mL (30-100)", "confidence": 0.97},
    {"text": "Fasting Blood Sugar: 98 mg/dL", "confidence": 0.95},
    {"text": "Platelets 2.5 x10^3/uL", "confidence": 0.58},
    {"text": "Thank you for visiting", "confidence": 0.99},
]


@pytest.fixture
def scan_app(sender):
    engine = FakeOcrEngine(REPORT_LINES)
    app = create_app(
        store=InMemoryStore(),
        push_sender=sender,
        settings=Settings(lab_scan_rate_limit=20),
        ocr_engine=engine,
    )
    return app, engine


def scan(client, image=None, mime="image/png"):
    return client.post(
        "/v1/labs/scan",
        json={"imageBase64": image if image is not None else png_b64(), "mimeType": mime},
    )


def test_parse_line_reads_value_unit_and_range():
    row = parse_line("Hemoglobin (Hb): 9.8 g/dL (12.0-15.0)")
    assert row == {
        "testId": "hemoglobin",
        "name": "Hemoglobin",
        "value": 9.8,
        "unit": "g/dL",
        "referenceRange": "12.0-15.0",
    }


def test_parse_line_reads_whole_numbers_and_other_tests():
    assert parse_line("Fasting Blood Sugar: 98 mg/dL")["value"] == 98
    assert parse_line("Fasting Blood Sugar: 98 mg/dL")["unit"] == "mg/dL"
    assert parse_line("TSH: 2.1 mIU/L")["testId"] == "tsh"
    assert parse_line("HBA1C 6.4 %")["testId"] == "hba1c"
    assert parse_line("Vitamin D 18 ng/mL")["testId"] == "vitamin-d"
    assert parse_line("LDL cholesterol 110 mg/dL")["testId"] == "ldl"
    assert parse_line("Platelet count 250 x10^3/uL")["testId"] == "platelets"
    assert parse_line("Hb 11.2 g/dL")["testId"] == "hemoglobin"


def test_parse_line_ignores_non_lab_lines():
    for text in [
        "Patient Name: Asha Devi",
        "City Diagnostics",
        "Hemoglobin reference range 12-15",
        "Sample collected on 01-12-2026",
        "",
    ]:
        assert parse_line(text) is None, text


def test_parse_line_rejects_absurd_or_missing_values():
    assert parse_line("Hemoglobin") is None
    assert parse_line("Hemoglobin 0 g/dL") is None
    assert parse_line("Hemoglobin 999999 g/dL") is None


def test_build_draft_marks_confirmation_and_low_confidence():
    draft = build_draft(REPORT_LINES, engine_name="fake-ocr")
    assert draft["engine"] == "fake-ocr"
    assert draft["requiresConfirmation"] is True
    by_id = {row["testId"]: row for row in draft["values"]}
    assert set(by_id) == {"hemoglobin", "hba1c", "tsh", "vitamin-d", "fasting-glucose", "platelets"}
    assert by_id["hemoglobin"]["value"] == 9.8
    assert by_id["platelets"]["lowConfidence"] is True
    assert by_id["hemoglobin"]["lowConfidence"] is False
    text = " ".join(draft["warnings"]).lower()
    assert "draft only" in text
    assert "confirm" in text
    assert "low confidence" in text
    # No diagnosis or advice, and no patient details from other OCR lines.
    serialised = str(draft)
    assert "Asha" not in serialised
    assert "diagnos" not in serialised.replace("not a diagnosis", "")
    assert "cure" not in serialised


def test_build_draft_flags_duplicate_values():
    draft = build_draft(
        [
            {"text": "Hemoglobin: 9.8 g/dL", "confidence": 0.95},
            {"text": "Hemoglobin: 11.2 g/dL", "confidence": 0.97},
        ]
    )
    assert len(draft["values"]) == 1
    assert draft["values"][0]["value"] == 11.2
    assert any("More than one value" in warning for warning in draft["warnings"])


def test_scan_endpoint_returns_draft(scan_app):
    app, engine = scan_app
    with TestClient(app) as client:
        res = scan(client)
        assert res.status_code == 200
        body = res.json()
        assert body["requiresConfirmation"] is True
        assert body["engine"] == "fake-ocr"
        values = {row["testId"]: row for row in body["values"]}
        assert values["hemoglobin"]["value"] == 9.8
        assert values["hemoglobin"]["unit"] == "g/dL"
        assert values["fasting-glucose"]["value"] == 98
        assert engine.calls == [PNG_BYTES]
        # OCR lines that are not lab tests are not echoed back.
        assert "Asha" not in res.text


def test_scan_endpoint_accepts_jpeg_and_data_url(scan_app):
    app, engine = scan_app
    with TestClient(app) as client:
        res = scan(client, image="data:image/jpeg;base64," + base64.b64encode(JPEG_BYTES).decode(), mime="image/jpeg")
        assert res.status_code == 200
        assert engine.calls[-1] == JPEG_BYTES


def test_scan_endpoint_rejects_bad_images(scan_app):
    app, engine = scan_app
    with TestClient(app) as client:
        bad_base64 = scan(client, image="not-base64!!!")
        assert bad_base64.status_code == 422
        assert bad_base64.json()["detail"]["code"] == "INVALID_IMAGE"

        wrong_signature = scan(client, image=png_b64(JPEG_BYTES), mime="image/png")
        assert wrong_signature.status_code == 422
        assert wrong_signature.json()["detail"]["code"] == "INVALID_IMAGE"

        wrong_mime = scan(client, mime="image/gif")
        assert wrong_mime.status_code == 422

        big = b"\x89PNG\r\n\x1a\n" + b"0" * (MAX_IMAGE_BYTES + 1)
        too_big = scan(client, image=base64.b64encode(big).decode())
        assert too_big.status_code == 413
        assert too_big.json()["detail"]["code"] == "IMAGE_TOO_LARGE"

        empty = client.post("/v1/labs/scan", json={"imageBase64": "", "mimeType": "image/png"})
        assert empty.status_code == 422
        assert engine.calls == []


def test_scan_endpoint_returns_503_without_paddleocr(sender):
    app = create_app(
        store=InMemoryStore(),
        push_sender=sender,
        settings=Settings(),
    )
    # No engine injected and PaddleOCR is not installed in the test environment.
    if default_ocr_engine() is not None:
        pytest.skip("PaddleOCR is installed here; the 503 path needs a missing engine.")
    with TestClient(app) as client:
        res = scan(client)
        assert res.status_code == 503
        assert res.json()["detail"]["code"] == "OCR_NOT_CONFIGURED"


def test_scan_endpoint_maps_ocr_failure_to_500(sender):
    engine = FakeOcrEngine(error=RuntimeError("model crashed"))
    app = create_app(store=InMemoryStore(), push_sender=sender, settings=Settings(), ocr_engine=engine)
    with TestClient(app) as client:
        res = scan(client)
        assert res.status_code == 500
        assert res.json()["detail"]["code"] == "OCR_FAILED"


def test_scan_endpoint_does_not_store_results(sender):
    store = InMemoryStore()
    engine = FakeOcrEngine(REPORT_LINES)
    app = create_app(store=store, push_sender=sender, settings=Settings(), ocr_engine=engine)
    with TestClient(app) as client:
        assert scan(client).status_code == 200
        assert scan(client).status_code == 200
        # The endpoint keeps nothing: no vault spaces, posts, check-ins or devices.
        assert store._spaces == {}
        assert store._office == {}
        assert store._posts == {}
        assert store._devices == {}


def test_scan_endpoint_is_rate_limited(sender):
    engine = FakeOcrEngine(REPORT_LINES)
    app = create_app(
        store=InMemoryStore(),
        push_sender=sender,
        settings=Settings(lab_scan_rate_limit=2),
        ocr_engine=engine,
    )
    with TestClient(app) as client:
        assert scan(client).status_code == 200
        assert scan(client).status_code == 200
        blocked = scan(client)
        assert blocked.status_code == 429
        assert blocked.json()["detail"]["code"] == "RATE_LIMITED"


def test_scan_endpoint_ignores_extra_fields(scan_app):
    app, engine = scan_app
    with TestClient(app) as client:
        res = client.post(
            "/v1/labs/scan",
            json={
                "imageBase64": png_b64(),
                "mimeType": "image/png",
                "patientName": "Asha",
                "note": "secret",
            },
        )
        assert res.status_code == 200
        assert "Asha" not in res.text
        assert "secret" not in res.text


def test_decode_image_accepts_webp():
    webp = b"RIFF" + b"\x00\x00\x00\x00" + b"WEBP" + b"0" * 32
    assert decode_image(base64.b64encode(webp).decode(), "image/webp") == webp
