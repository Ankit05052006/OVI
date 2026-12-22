"""PaddleOCR lab-report scanner.

Reads a lab report photo into a draft list of values. It never stores the image
or the result, never gives advice, and marks every value for user confirmation.

PaddleOCR is optional: install ``backend/requirements-ai.txt`` to enable it.
Without it the endpoint returns 503 OCR_NOT_CONFIGURED. OCR runs locally on the
server; no image leaves the server process, and no OCR text is logged.
"""

from __future__ import annotations

import base64
import binascii
import importlib.util
import re
from typing import Any, Protocol

MAX_IMAGE_BYTES = 5 * 1024 * 1024
ALLOWED_MIME_TYPES = ("image/png", "image/jpeg", "image/webp")
MAX_VALUES = 40
LOW_CONFIDENCE = 0.75
MAX_NUMBER = 100_000.0

DRAFT_WARNING = (
    "Draft only. Check each value against your report and confirm it with a "
    "doctor or lab. This is not a diagnosis."
)


class InvalidImage(ValueError):
    """Raised when the uploaded photo is missing, too large or not a known image."""

    def __init__(self, code: str, message: str, status_code: int = 422) -> None:
        super().__init__(message)
        self.code = code
        self.status_code = status_code


class OcrUnavailable(RuntimeError):
    """Raised when the optional PaddleOCR engine is not installed."""


class OcrFailed(RuntimeError):
    """Raised when the OCR engine breaks while reading an image."""


class OcrEngine(Protocol):
    name: str

    def recognize(self, image_bytes: bytes) -> list[dict[str, Any]]:
        """Return OCR lines as {text, confidence} dicts."""


# Reviewed list of common lab tests. Aliases are lowercase regex fragments.
TESTS: list[dict[str, Any]] = [
    {"id": "hba1c", "name": "HbA1c", "aliases": [r"hba1c", r"glycated\s*ha?emoglobin", r"glycosylated\s*ha?emoglobin"]},
    {"id": "hemoglobin", "name": "Hemoglobin", "aliases": [r"ha?emoglobin", r"\bhb\b"]},
    {"id": "tsh", "name": "TSH", "aliases": [r"\btsh\b", r"thyroid\s*stimulating\s*hormone"]},
    {"id": "free-t4", "name": "Free T4", "aliases": [r"free\s*t4", r"\bft4\b"]},
    {"id": "vitamin-d", "name": "Vitamin D", "aliases": [r"25[- ]?oh\s*vitamin\s*d", r"25[- ]?hydroxy\s*vitamin\s*d", r"vitamin\s*d3?", r"\bvit\s*d3?\b"]},
    {"id": "vitamin-b12", "name": "Vitamin B12", "aliases": [r"vitamin\s*b12", r"\bb12\b", r"cobalamin"]},
    {"id": "ferritin", "name": "Ferritin", "aliases": [r"ferritin"]},
    {"id": "fasting-glucose", "name": "Fasting blood sugar", "aliases": [r"fasting\s*(?:blood\s*)?(?:sugar|glucose)", r"\bfbs\b", r"\bfpg\b"]},
    {"id": "total-cholesterol", "name": "Total cholesterol", "aliases": [r"total\s*cholesterol", r"cholesterol\s*[-:]?\s*total"]},
    {"id": "ldl", "name": "LDL cholesterol", "aliases": [r"\bldl(?:\s*[- ]?\s*c)?\b", r"\bldl\s*cholesterol\b"]},
    {"id": "hdl", "name": "HDL cholesterol", "aliases": [r"\bhdl(?:\s*[- ]?\s*c)?\b", r"\bhdl\s*cholesterol\b"]},
    {"id": "triglycerides", "name": "Triglycerides", "aliases": [r"triglycerides?", r"\btg\b"]},
    {"id": "creatinine", "name": "Creatinine", "aliases": [r"creatinine"]},
    {"id": "platelets", "name": "Platelet count", "aliases": [r"platelets?(?:\s*count)?", r"\bplt\b"]},
    {"id": "wbc", "name": "White blood cells", "aliases": [r"white\s*blood\s*(?:cell|cells|count)", r"\bwbc\b", r"total\s*leu[ck]ocyte\s*count", r"\btlc\b"]},
    {"id": "rbc", "name": "Red blood cells", "aliases": [r"red\s*blood\s*(?:cell|cells|count)", r"\brbc\b"]},
    {"id": "esr", "name": "ESR", "aliases": [r"\besr\b", r"erythrocyte\s*sedimentation"]},
]

_ALIAS_PATTERNS: list[tuple[dict[str, Any], re.Pattern[str]]] = [
    (test, re.compile(r"(?<![a-z])(?:" + "|".join(test["aliases"]) + r")(?![a-z])"))
    for test in TESTS
]

# Unit starts with a letter, %, µ or / (for "/uL"). Digits are allowed after that.
_UNIT_RE = re.compile(r"\s*([a-zA-Zµμ/%^][a-zA-Z0-9µμ/%^.]*)")
_RANGE_RE = re.compile(r"\(?\s*(\d+(?:\.\d+)?)\s*(?:-|to)\s*(\d+(?:\.\d+)?)\s*\)?")
_RANGE_WORDS_RE = re.compile(r"\b(?:range|reference|normal)\b")


def decode_image(image_base64: str, mime_type: str) -> bytes:
    """Check the mime type, base64 text, size and file signature of the photo."""
    if mime_type not in ALLOWED_MIME_TYPES:
        raise InvalidImage("UNSUPPORTED_IMAGE", "Use a PNG, JPEG or WebP image.")
    raw = (image_base64 or "").strip()
    if raw.startswith("data:"):
        # Accept an optional data URL header and keep only the base64 part.
        parts = raw.split(",", 1)
        if len(parts) != 2:
            raise InvalidImage("INVALID_IMAGE", "The image is not valid base64.")
        raw = parts[1].strip()
    raw = re.sub(r"\s+", "", raw)
    try:
        data = base64.b64decode(raw, validate=True)
    except (binascii.Error, ValueError):
        raise InvalidImage("INVALID_IMAGE", "The image is not valid base64.")
    if not data:
        raise InvalidImage("INVALID_IMAGE", "The image is empty.")
    if len(data) > MAX_IMAGE_BYTES:
        raise InvalidImage("IMAGE_TOO_LARGE", "The image is larger than 5 MB.", status_code=413)
    is_png = data.startswith(b"\x89PNG\r\n\x1a\n")
    is_jpeg = data.startswith(b"\xff\xd8\xff")
    is_webp = data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    if not ((mime_type == "image/png" and is_png) or (mime_type == "image/jpeg" and is_jpeg) or (mime_type == "image/webp" and is_webp)):
        raise InvalidImage("INVALID_IMAGE", "The image does not match its file type.")
    return data


def _clean_line(text: str) -> str:
    text = text.replace("\u00a0", " ").replace("：", ":").replace("–", "-").replace("—", "-").replace("−", "-")
    return re.sub(r"\s+", " ", text).strip()


def _find_value(rest: str) -> tuple[int | float, str, str | None] | None:
    match = re.search(r"^[^0-9]{0,24}?(\d+(?:\.\d+)?)", rest)
    if match is None:
        return None
    prefix = rest[: match.start(1)]
    if _RANGE_WORDS_RE.search(prefix.lower()):
        return None
    raw_value = match.group(1)
    value: int | float = float(raw_value) if "." in raw_value else int(raw_value)
    if float(value) <= 0 or float(value) > MAX_NUMBER:
        return None
    after = rest[match.end(1):]
    unit_match = _UNIT_RE.match(after)
    unit = unit_match.group(1) if unit_match else ""
    range_match = _RANGE_RE.search(after)
    reference = f"{range_match.group(1)}-{range_match.group(2)}" if range_match else None
    return value, unit, reference


def parse_line(text: str) -> dict[str, Any] | None:
    """Turn one OCR line into a draft value, or None when it is not a lab test."""
    line = _clean_line(text)
    if not line:
        return None
    lowered = line.lower()
    for test, pattern in _ALIAS_PATTERNS:
        match = pattern.search(lowered)
        if match is None:
            continue
        found = _find_value(line[match.end():])
        if found is None:
            return None
        value, unit, reference = found
        return {
            "testId": test["id"],
            "name": test["name"],
            "value": value,
            "unit": unit,
            "referenceRange": reference,
        }
    return None


def build_draft(lines: list[dict[str, Any]], engine_name: str = "paddleocr") -> dict[str, Any]:
    """Build the draft from OCR lines. Every value waits for user confirmation."""
    entries: dict[str, dict[str, Any]] = {}
    duplicates: set[str] = set()
    for line in lines:
        if not isinstance(line, dict):
            continue
        text = str(line.get("text", ""))
        try:
            confidence = float(line.get("confidence", 0.0) or 0.0)
        except (TypeError, ValueError):
            confidence = 0.0
        confidence = max(0.0, min(1.0, confidence))
        if confidence < LOW_CONFIDENCE:
            # Low-confidence lines still make a draft, but they are flagged below.
            pass
        parsed = parse_line(text)
        if parsed is None:
            continue
        parsed["confidence"] = round(confidence, 2)
        parsed["lowConfidence"] = confidence < LOW_CONFIDENCE
        existing = entries.get(parsed["testId"])
        if existing is None:
            entries[parsed["testId"]] = parsed
            continue
        if existing["value"] != parsed["value"]:
            duplicates.add(parsed["name"])
        if parsed["confidence"] > existing["confidence"]:
            entries[parsed["testId"]] = parsed

    all_values = list(entries.values())
    values = all_values[:MAX_VALUES]
    warnings = [DRAFT_WARNING]
    if len(all_values) > MAX_VALUES:
        warnings.append(f"Only the first {MAX_VALUES} values are shown. Check the full report.")
    for name in sorted(duplicates):
        warnings.append(f"More than one value was found for {name}. Check which one is right.")
    if any(value["lowConfidence"] for value in values):
        warnings.append("Some values were read with low confidence. Check them carefully.")
    return {
        "engine": engine_name,
        "values": values,
        "requiresConfirmation": True,
        "warnings": warnings,
    }


class PaddleOcrEngine:
    """Local PaddleOCR engine. The model is loaded on the first photo."""

    name = "paddleocr"

    def __init__(self) -> None:
        self._ocr = None

    def recognize(self, image_bytes: bytes) -> list[dict[str, Any]]:
        try:
            import cv2  # type: ignore[import-not-found]
            import numpy as np  # type: ignore[import-not-found]
            from paddleocr import PaddleOCR  # type: ignore[import-not-found]
        except Exception as exc:
            raise OcrUnavailable("PaddleOCR is not installed.") from exc
        try:
            image = cv2.imdecode(np.frombuffer(image_bytes, dtype=np.uint8), cv2.IMREAD_COLOR)
            if image is None:
                raise InvalidImage("INVALID_IMAGE", "The image could not be read.")
            if self._ocr is None:
                # Angle classifier helps with rotated phone photos. English model only.
                self._ocr = PaddleOCR(use_angle_cls=True, lang="en", show_log=False)
            raw = self._ocr.ocr(image, cls=True)
        except InvalidImage:
            raise
        except Exception as exc:
            raise OcrFailed("The OCR engine could not read the image.") from exc
        lines: list[dict[str, Any]] = []
        for page in raw or []:
            for item in page or []:
                if not isinstance(item, (list, tuple)) or len(item) < 2:
                    continue
                payload = item[1]
                if isinstance(payload, (list, tuple)) and len(payload) >= 2:
                    try:
                        lines.append({"text": str(payload[0]), "confidence": float(payload[1])})
                    except (TypeError, ValueError):
                        continue
                elif isinstance(payload, str):
                    lines.append({"text": payload, "confidence": 0.5})
        return lines


def default_ocr_engine() -> OcrEngine | None:
    """Return the PaddleOCR engine when the package is installed, else None."""
    try:
        if importlib.util.find_spec("paddleocr") is None:
            return None
    except Exception:
        return None
    return PaddleOcrEngine()


def scan_lab_report(image_base64: str, mime_type: str, engine: OcrEngine | None) -> dict[str, Any]:
    """Read one lab photo into a draft. Nothing is stored or logged."""
    if engine is None:
        raise OcrUnavailable("PaddleOCR is not installed.")
    data = decode_image(image_base64, mime_type)
    try:
        lines = engine.recognize(data)
    except OcrUnavailable:
        raise
    except InvalidImage:
        raise
    except Exception as exc:
        raise OcrFailed("The OCR engine could not read the image.") from exc
    return build_draft(list(lines or []), engine_name=getattr(engine, "name", "paddleocr"))
