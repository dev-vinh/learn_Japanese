"""CLI entrypoint for the Anki ETL pipeline (CSV Flow 1, .apkg Flow 2, and SQL Seeder)."""

import argparse
import shutil
from pathlib import Path

from parsers.csv_parser import parse_jlpt_csv
from uploaders.sql_seed_generator import generate_full_sql


def cmd_import_csv(args: argparse.Namespace) -> None:
    from dotenv import load_dotenv
    from uploaders.mysql_seeder import MySqlVocabularySeeder

    load_dotenv("config.env")
    records = parse_jlpt_csv(Path(args.file), args.level)
    print(f"Parsed {len(records)} JLPT {args.level} records from {args.file}")
    if args.dry_run:
        print("Dry-run sample:", records[:2])
        return
    seeder = MySqlVocabularySeeder()
    try:
        affected = seeder.upsert_csv_records(records)
        print(f"Upserted into MySQL (affected rows: {affected})")
    finally:
        seeder.close()


def cmd_import_apkg(args: argparse.Namespace) -> None:
    from dotenv import load_dotenv
    from parsers.apkg_extractor import extract_apkg
    from uploaders.mysql_seeder import MySqlVocabularySeeder
    from uploaders.r2_media_uploader import R2MediaUploader

    load_dotenv("config.env")
    records, extract_dir, media_map = extract_apkg(Path(args.file), Path(args.mapping))
    print(f"Extracted {len(records)} notes from {args.file}")
    try:
        if args.dry_run:
            print("Dry-run sample:", records[:2])
            return

        uploader = R2MediaUploader()
        for r in records:
            if r.get("word_audio_file") and r["word_audio_file"] in media_map:
                blob = extract_dir / media_map[r["word_audio_file"]]
                r["audio_url"] = uploader.upload_audio(
                    blob, r["word_audio_file"], r["source_deck"], r["jlpt_level"]
                )
            if r.get("example_audio_file") and r["example_audio_file"] in media_map:
                blob = extract_dir / media_map[r["example_audio_file"]]
                r["example_audio_url"] = uploader.upload_audio(
                    blob, r["example_audio_file"], r["source_deck"], r["jlpt_level"]
                )
            if r.get("image_file") and r["image_file"] in media_map:
                blob = extract_dir / media_map[r["image_file"]]
                r["image_url"] = uploader.upload_image(blob, r["image_file"], r["source_deck"])

        seeder = MySqlVocabularySeeder()
        try:
            merged = seeder.merge_apkg_records(records)
            print(f"Merged {merged} .apkg records into MySQL")
        finally:
            seeder.close()
    finally:
        shutil.rmtree(extract_dir, ignore_errors=True)


def cmd_generate_sql(args: argparse.Namespace) -> None:
    stats = generate_full_sql(Path(args.raw_dir), Path(args.out))
    print(f"Generated SQL seed at {args.out}: {stats}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Nihongo Platform Anki ETL Pipeline")
    sub = parser.add_subparsers(dest="command", required=True)

    p_csv = sub.add_parser("import-csv", help="Import open-anki-jlpt-decks CSV")
    p_csv.add_argument("--level", required=True, choices=["N5", "N4", "N3", "N2", "N1"])
    p_csv.add_argument("--file", required=True)
    p_csv.add_argument("--dry-run", action="store_true")
    p_csv.set_defaults(func=cmd_import_csv)

    p_apkg = sub.add_parser("import-apkg", help="Extract .apkg, upload media to R2, merge MySQL")
    p_apkg.add_argument("--file", required=True)
    p_apkg.add_argument("--mapping", required=True)
    p_apkg.add_argument("--dry-run", action="store_true")
    p_apkg.set_defaults(func=cmd_import_apkg)

    p_sql = sub.add_parser("generate-sql", help="Generate idempotent MySQL seed SQL for N5-N1")
    p_sql.add_argument("--raw-dir", default="raw-data")
    p_sql.add_argument("--out", default="raw-data/seed_all_jlpt.sql")
    p_sql.set_defaults(func=cmd_generate_sql)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
