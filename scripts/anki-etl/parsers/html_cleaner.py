"""HTML, Furigana, media tag cleaning and Unicode NFC normalization for Anki fields."""

import html
import re
import unicodedata
from typing import Optional

SOUND_REGEX = re.compile(r"\[sound:([^\]]+)\]")
IMG_REGEX = re.compile(r"<img[^>]+src=[\"']([^\"']+)[\"']", re.IGNORECASE)
RUBY_HTML_REGEX = re.compile(
    r"<ruby>\s*([^<]+?)\s*<rt>\s*([^<]+?)\s*</rt>\s*</ruby>",
    re.IGNORECASE,
)
BRACKET_FURIGANA_REGEX = re.compile(r"\[[^\]]+\]")
HTML_TAG_REGEX = re.compile(r"<[^>]+>")
WHITESPACE_REGEX = re.compile(r"\s+")


def normalize_nfc(text: str) -> str:
    return unicodedata.normalize("NFC", text).strip()


def extract_sound_filename(raw: str) -> Optional[str]:
    match = SOUND_REGEX.search(raw or "")
    return match.group(1).strip() if match else None


def extract_image_filename(raw: str) -> Optional[str]:
    match = IMG_REGEX.search(raw or "")
    return match.group(1).strip() if match else None


def normalize_furigana(raw: str) -> str:
    """Convert <ruby>食<rt>た</rt></ruby>べる into standardized 食[た]べる format."""
    if not raw:
        return ""
    converted = RUBY_HTML_REGEX.sub(r"\1[\2]", raw)
    return clean_html_text(converted)


def strip_furigana_brackets(furigana_markup: str) -> str:
    """Strip [reading] annotations to obtain plain word text (食[た]べる -> 食べる)."""
    return normalize_nfc(BRACKET_FURIGANA_REGEX.sub("", furigana_markup or ""))


def clean_html_text(raw: str) -> str:
    """Remove sound tags, HTML markup, decode entities, collapse spaces, and apply NFC."""
    if not raw:
        return ""
    without_sound = SOUND_REGEX.sub("", raw)
    without_tags = HTML_TAG_REGEX.sub(" ", without_sound)
    decoded = html.unescape(without_tags)
    collapsed = WHITESPACE_REGEX.sub(" ", decoded)
    return normalize_nfc(collapsed)
