"""Idempotent MySQL 8.0 seeder for vocabularies (CSV upsert + .apkg enrichment merge)."""

import json
import os
from typing import Any, Dict, List

import mysql.connector


class MySqlVocabularySeeder:
    def __init__(self) -> None:
        self.conn = mysql.connector.connect(
            host=os.environ.get("MYSQL_HOST", "localhost"),
            port=int(os.environ.get("MYSQL_PORT", "3306")),
            database=os.environ.get("MYSQL_DATABASE", "nihongo_platform"),
            user=os.environ.get("MYSQL_USER", "nihongo_user"),
            password=os.environ.get("MYSQL_PASSWORD", ""),
            charset="utf8mb4",
            collation="utf8mb4_0900_ai_ci",
        )

    def close(self) -> None:
        self.conn.close()

    def upsert_csv_records(self, records: List[Dict[str, Any]]) -> int:
        sql = """
            INSERT INTO vocabularies (
                anki_guid, source_deck, jlpt_level, word, reading,
                furigana_markup, meaning_en, tags
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                meaning_en = COALESCE(VALUES(meaning_en), meaning_en),
                tags = VALUES(tags),
                updated_at = CURRENT_TIMESTAMP(6)
        """
        cursor = self.conn.cursor()
        batch = [
            (
                r["anki_guid"],
                r["source_deck"],
                r["jlpt_level"],
                r["word"],
                r["reading"],
                r["furigana_markup"],
                r["meaning_en"],
                json.dumps(r["tags"], ensure_ascii=False),
            )
            for r in records
        ]
        cursor.executemany(sql, batch)
        self.conn.commit()
        affected = cursor.rowcount
        cursor.close()
        return affected

    def merge_apkg_records(self, records: List[Dict[str, Any]]) -> int:
        """
        Merge .apkg media & example sentences into existing JLPT CSV entries by (word, reading),
        or insert new entries if not yet present.
        """
        update_sql = """
            UPDATE vocabularies
            SET
                furigana_markup = COALESCE(NULLIF(%s, ''), furigana_markup),
                audio_url = COALESCE(%s, audio_url),
                image_url = COALESCE(%s, image_url),
                example_sentence_jp = COALESCE(NULLIF(%s, ''), example_sentence_jp),
                example_audio_url = COALESCE(%s, example_audio_url),
                updated_at = CURRENT_TIMESTAMP(6)
            WHERE word = %s AND reading = %s
        """
        insert_sql = """
            INSERT INTO vocabularies (
                anki_guid, source_deck, jlpt_level, word, reading,
                furigana_markup, meaning_en, audio_url, image_url,
                example_sentence_jp, example_audio_url, tags
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                audio_url = COALESCE(VALUES(audio_url), audio_url),
                image_url = COALESCE(VALUES(image_url), image_url),
                example_sentence_jp = COALESCE(VALUES(example_sentence_jp), example_sentence_jp),
                example_audio_url = COALESCE(VALUES(example_audio_url), example_audio_url),
                updated_at = CURRENT_TIMESTAMP(6)
        """
        cursor = self.conn.cursor()
        processed = 0
        for r in records:
            cursor.execute(
                update_sql,
                (
                    r.get("furigana_markup"),
                    r.get("audio_url"),
                    r.get("image_url"),
                    r.get("example_sentence_jp"),
                    r.get("example_audio_url"),
                    r["word"],
                    r["reading"],
                ),
            )
            if cursor.rowcount == 0:
                cursor.execute(
                    insert_sql,
                    (
                        r["anki_guid"],
                        r["source_deck"],
                        r["jlpt_level"],
                        r["word"],
                        r["reading"],
                        r.get("furigana_markup"),
                        r.get("meaning_en"),
                        r.get("audio_url"),
                        r.get("image_url"),
                        r.get("example_sentence_jp"),
                        r.get("example_audio_url"),
                        json.dumps(r.get("tags", []), ensure_ascii=False),
                    ),
                )
            processed += 1

        self.conn.commit()
        cursor.close()
        return processed
