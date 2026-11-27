"""Flow 1: Parse open-anki-jlpt-decks CSV files (n5.csv .. n1.csv)."""

import csv
import hashlib
from pathlib import Path
from typing import Any, Dict, List

from parsers.html_cleaner import normalize_nfc
from parsers.kana_romaji import build_furigana_markup, kana_to_romaji


def generate_csv_guid(jlpt_level: str, word: str, reading: str) -> str:
    raw = f"{jlpt_level}:{word}:{reading}".encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:64]


def parse_jlpt_csv(csv_path: Path, jlpt_level: str) -> List[Dict[str, Any]]:
    level = jlpt_level.upper().strip()
    source_deck = f"open-anki-jlpt-{level.lower()}"
    records: List[Dict[str, Any]] = []
    seen_guids = set()

    with csv_path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            reading = normalize_nfc(row.get("reading", ""))
            expression = normalize_nfc(row.get("expression", "")) or reading
            if not expression:
                continue

            effective_reading = reading or expression
            guid = generate_csv_guid(level, expression, effective_reading)
            if guid in seen_guids:
                continue
            seen_guids.add(guid)

            meaning_en = normalize_nfc(row.get("meaning", ""))
            raw_tags = normalize_nfc(row.get("tags", ""))
            tags = [t for t in raw_tags.split() if t]
            if f"JLPT_{level}" not in tags:
                tags.append(f"JLPT_{level}")

            records.append(
                {
                    "anki_guid": guid,
                    "source_deck": source_deck,
                    "jlpt_level": level,
                    "word": expression,
                    "reading": effective_reading,
                    "furigana_markup": build_furigana_markup(expression, effective_reading),
                    "romaji": kana_to_romaji(effective_reading),
                    "meaning_en": meaning_en,
                    "tags": tags,
                }
            )

    return records
