"""Flow 2: Extract .apkg archives (supports legacy SQLite and zstd-compressed collection.anki21b)."""

import json
import sqlite3
import tempfile
import zipfile
from pathlib import Path
from typing import Any, Dict, List, Tuple

import zstandard as zstd

from parsers.html_cleaner import (
    clean_html_text,
    extract_image_filename,
    extract_sound_filename,
    normalize_furigana,
    strip_furigana_brackets,
)

UNIT_SEPARATOR = "\x1f"


def _decompress_zstd(src: Path, dst: Path) -> None:
    dctx = zstd.ZstdDecompressor()
    with src.open("rb") as inp, dst.open("wb") as out:
        dctx.copy_stream(inp, out)


def _load_media_map(extract_dir: Path) -> Dict[str, str]:
    media_file = extract_dir / "media"
    if not media_file.exists():
        return {}
    raw_bytes = media_file.read_bytes()
    # Anki 2.1.50+ may zstd-compress the media file
    if raw_bytes[:4] == b"\x28\xb5\x2f\xfd":
        raw_bytes = zstd.ZstdDecompressor().decompress(raw_bytes)
    try:
        mapping = json.loads(raw_bytes.decode("utf-8"))
        # Reverse map: original_filename -> numeric_blob_key
        return {str(filename): str(num_key) for num_key, filename in mapping.items()}
    except Exception:
        return {}


def _resolve_sqlite_db(extract_dir: Path) -> Path:
    anki21b = extract_dir / "collection.anki21b"
    if anki21b.exists():
        out_db = extract_dir / "collection_decompressed.sqlite"
        _decompress_zstd(anki21b, out_db)
        return out_db

    for candidate in ("collection.anki21", "collection.anki2"):
        path = extract_dir / candidate
        if path.exists():
            return path

    raise FileNotFoundError("No Anki SQLite collection found inside .apkg archive")


def extract_apkg(apkg_path: Path, mapping_path: Path) -> Tuple[List[Dict[str, Any]], Path, Dict[str, str]]:
    """
    Extracts notes from an .apkg file using a deck-specific field mapping JSON.
    Returns (records, extract_dir, filename_to_blob_map).
    Caller is responsible for cleaning up extract_dir after uploading media.
    """
    mapping = json.loads(mapping_path.read_text(encoding="utf-8"))
    source_deck = mapping["sourceDeck"]
    default_level = mapping.get("defaultJlptLevel", "N5")
    idx = mapping["fieldIndex"]

    extract_dir = Path(tempfile.mkdtemp(prefix=f"anki_extract_{source_deck}_"))
    with zipfile.ZipFile(apkg_path, "r") as zf:
        zf.extractall(extract_dir)

    db_path = _resolve_sqlite_db(extract_dir)
    media_map = _load_media_map(extract_dir)

    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    rows = conn.execute("SELECT id, guid, mid, tags, flds FROM notes").fetchall()
    conn.close()

    def get_field(fields: List[str], key: str) -> str:
        pos = idx.get(key)
        if pos is None or pos >= len(fields):
            return ""
        return fields[pos]

    records: List[Dict[str, Any]] = []
    for row in rows:
        fields = row["flds"].split(UNIT_SEPARATOR)
        raw_word = get_field(fields, "word")
        furigana_markup = normalize_furigana(raw_word)
        word = strip_furigana_brackets(furigana_markup)
        reading = clean_html_text(get_field(fields, "reading")) or word
        if not word:
            continue

        tags = [t for t in (row["tags"] or "").split() if t]
        records.append(
            {
                "anki_guid": str(row["guid"])[:64],
                "source_deck": source_deck,
                "jlpt_level": default_level,
                "word": word,
                "reading": reading,
                "furigana_markup": furigana_markup,
                "meaning_en": clean_html_text(get_field(fields, "meaningEn")),
                "example_sentence_jp": clean_html_text(get_field(fields, "exampleJp")),
                "word_audio_file": extract_sound_filename(get_field(fields, "wordAudio")),
                "example_audio_file": extract_sound_filename(get_field(fields, "exampleAudio")),
                "image_file": extract_image_filename(get_field(fields, "image")),
                "tags": tags,
            }
        )

    return records, extract_dir, media_map
