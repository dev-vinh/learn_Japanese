"""Flow 1: Parse open-anki-jlpt-decks CSV files (n5.csv .. n1.csv)."""

import csv
import hashlib
from pathlib import Path
from typing import Any, Dict, List

from parsers.html_cleaner import normalize_nfc


def generate_csv_guid(jlpt_level: str, word: str, reading: str) -> str:
    raw = f"{jlpt_level}:{word}:{reading}".encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:64]


def parse_jlpt_csv(csv_path: Path, jlpt_level: str) -> List[Dict[str, Any]]:
    level = jlpt_level.upper().strip()
    source_deck = f"open-anki-jlpt-{level.lower()}"
    records: List[Dict[str, Any]] = []

    with csv_path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            reading = normalize_nfc(row.get("reading", ""))
            expression = normalize_nfc(row.get("expression", "")) or reading
            if not expression:
                continue

            meaning_en = normalize_nfc(row.get("meaning", ""))
            raw_tags = normalize_nfc(row.get("tags", ""))
            tags = [t for t in raw_tags.split() if t]
            if f"JLPT_{level}" not in tags:
                tags.append(f"JLPT_{level}")

            records.append(
                {
                    "anki_guid": generate_csv_guid(level, expression, reading),
                    "source_deck": source_deck,
                    "jlpt_level": level,
                    "word": expression,
                    "reading": reading or expression,
                    "furigana_markup": expression,
                    "meaning_en": meaning_en,
                    "tags": tags,
                }
            )

    return records
