import re

# Pre-moderation keyword screen for anonymous community posts.
# This is a simple first pass, not a full trust and safety system.

BLOCKED_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("contact", re.compile(r"(?:\+?\d[\d\s-]{8,}\d)")),
    ("link", re.compile(r"https?://|www\.", re.IGNORECASE)),
    ("abuse", re.compile(r"\b(idiot|stupid|whore|slut|bitch)\b", re.IGNORECASE)),
    ("medical_sale", re.compile(r"\b(buy|sell|cheap)\b.{0,20}\b(medicine|tablet|abortion pill)\b", re.IGNORECASE)),
]

REVIEW_WORDS = re.compile(r"\b(kill myself|suicide|die|hurt me|beat me)\b", re.IGNORECASE)


def screen_post_text(text: str) -> tuple[bool, str]:
    """Returns (allowed, reason). Blocked posts get a plain code, never stored."""
    for reason, pattern in BLOCKED_PATTERNS:
        if pattern.search(text):
            return False, reason
    return True, "ok"


def needs_human_review(text: str) -> bool:
    return bool(REVIEW_WORDS.search(text))
