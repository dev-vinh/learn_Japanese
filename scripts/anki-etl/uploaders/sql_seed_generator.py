"""Generate an idempotent MySQL seed script from open-anki-jlpt-decks CSVs (N5 -> N1)."""

import json
import random
from pathlib import Path
from typing import Any, Dict, List

from parsers.csv_parser import parse_jlpt_csv

LEVEL_THEMES = {
    "N5": [
        ("Từ vựng thiết yếu N5 — Phần 1", "Làm quen các từ vựng cơ bản nhất của JLPT N5.", "#58CC02"),
        ("Từ vựng thiết yếu N5 — Phần 2", "Mở rộng danh từ, tính từ và động từ thông dụng N5.", "#1CB0F6"),
        ("Từ vựng thiết yếu N5 — Phần 3", "Giao tiếp hàng ngày và đồ vật xung quanh.", "#CE82FF"),
        ("Từ vựng thiết yếu N5 — Phần 4", "Thời gian, địa điểm và phương hướng.", "#FF9600"),
    ],
    "N4": [
        ("Sơ cấp N4 — Phần 1", "Động từ ghép, tính từ và biểu đạt hội thoại N4.", "#1CB0F6"),
        ("Sơ cấp N4 — Phần 2", "Đời sống, công việc và trường học N4.", "#58CC02"),
        ("Sơ cấp N4 — Phần 3", "Cảm xúc, sức khỏe và kế hoạch cá nhân.", "#CE82FF"),
    ],
    "N3": [
        ("Trung cấp N3 — Phần 1", "Từ vựng đọc hiểu và hội thoại tự nhiên N3.", "#CE82FF"),
        ("Trung cấp N3 — Phần 2", "Xã hội, tin tức đơn giản và công việc.", "#1CB0F6"),
        ("Trung cấp N3 — Phần 3", "Biểu đạt trừu tượng và ngữ cảnh trang trọng.", "#FF9600"),
    ],
    "N2": [
        ("Trung cao cấp N2 — Phần 1", "Tiếng Nhật công sở và báo chí N2.", "#FF9600"),
        ("Trung cao cấp N2 — Phần 2", "Kinh tế, văn hóa và từ vựng Hán-Nhật N2.", "#CE82FF"),
    ],
    "N1": [
        ("Cao cấp N1 — Phần 1", "Từ vựng học thuật, văn viết và chuyên môn N1.", "#FF4B4B"),
        ("Cao cấp N1 — Phần 2", "Thành ngữ, sắc thái nâng cao và đọc hiểu N1.", "#CE82FF"),
    ],
}


def sql_str(val: str) -> str:
    escaped = (
        val.replace("\\", "\\\\")
        .replace("'", "\\'")
        .replace("\n", " ")
        .replace("\r", "")
    )
    return f"'{escaped}'"


def short_meaning(meaning: str) -> str:
    first = meaning.split(";")[0].split(",")[0].strip()
    return first[:60] if first else meaning[:60]


def generate_full_sql(raw_data_dir: Path, output_sql: Path) -> Dict[str, int]:
    rng = random.Random(42)
    lines: List[str] = [
        "SET NAMES utf8mb4;",
        "SET time_zone = '+00:00';",
        "SET FOREIGN_KEY_CHECKS = 0;",
        "",
    ]

    stats: Dict[str, int] = {"vocabularies": 0, "units": 0, "lessons": 0, "exercises": 0}
    level_records: Dict[str, List[Dict[str, Any]]] = {}

    # 1. Upsert all vocabularies from n5.csv .. n1.csv
    for level in ("N5", "N4", "N3", "N2", "N1"):
        csv_file = raw_data_dir / f"{level.lower()}.csv"
        if not csv_file.exists():
            continue
        records = parse_jlpt_csv(csv_file, level)
        level_records[level] = records
        stats["vocabularies"] += len(records)

        # Batch insert in chunks of 200 rows
        chunk_size = 200
        for i in range(0, len(records), chunk_size):
            chunk = records[i : i + chunk_size]
            values_sql = []
            for r in chunk:
                values_sql.append(
                    f"({sql_str(r['anki_guid'])}, {sql_str(r['source_deck'])}, {sql_str(r['jlpt_level'])}, "
                    f"{sql_str(r['word'][:100])}, {sql_str(r['reading'][:150])}, "
                    f"{sql_str(r['furigana_markup'][:255])}, {sql_str(r['romaji'][:150])}, "
                    f"{sql_str(r['meaning_en'])}, {sql_str(json.dumps(r['tags'], ensure_ascii=False))}, TRUE)"
                )
            lines.append(
                "INSERT INTO vocabularies "
                "(anki_guid, source_deck, jlpt_level, word, reading, furigana_markup, romaji, meaning_en, tags, is_verified) VALUES\n"
                + ",\n".join(values_sql)
                + "\nON DUPLICATE KEY UPDATE "
                "furigana_markup = VALUES(furigana_markup), "
                "romaji = VALUES(romaji), "
                "meaning_en = VALUES(meaning_en), "
                "tags = VALUES(tags), "
                "is_verified = TRUE;"
            )

    # 2. Rebuild Units, Lessons & Exercises from real JLPT vocabularies
    lines.extend([
        "",
        "DELETE FROM exercises;",
        "DELETE FROM lessons;",
        "DELETE FROM units;",
        "ALTER TABLE units AUTO_INCREMENT = 1;",
        "ALTER TABLE lessons AUTO_INCREMENT = 1;",
        "ALTER TABLE exercises AUTO_INCREMENT = 1;",
        "",
    ])

    unit_id = 0
    lesson_id = 0
    lessons_per_unit = 4
    words_per_lesson = 6

    for level in ("N5", "N4", "N3", "N2", "N1"):
        recs = [r for r in level_records.get(level, []) if r["meaning_en"]]
        if len(recs) < 10:
            continue
        themes = LEVEL_THEMES[level]
        cursor_idx = 0

        for unit_num, (title, desc, color) in enumerate(themes, start=1):
            unit_id += 1
            stats["units"] += 1
            lines.append(
                f"INSERT INTO units (id, jlpt_level_id, unit_number, title, description, theme_color) "
                f"VALUES ({unit_id}, (SELECT id FROM jlpt_levels WHERE code = {sql_str(level)}), "
                f"{unit_num}, {sql_str(title)}, {sql_str(desc)}, {sql_str(color)});"
            )

            for l_order in range(1, lessons_per_unit + 1):
                batch = recs[cursor_idx : cursor_idx + words_per_lesson]
                cursor_idx += words_per_lesson
                if len(batch) < 5:
                    break

                lesson_id += 1
                stats["lessons"] += 1
                lesson_type = "REVIEW" if l_order == lessons_per_unit else "STANDARD"
                sample_words = " • ".join(w["word"] for w in batch[:2])
                lesson_title = f"Bài {l_order}: {sample_words}"
                xp_reward = 20 if lesson_type == "REVIEW" else 15

                lines.append(
                    f"INSERT INTO lessons (id, unit_id, lesson_order, title, lesson_type, xp_reward) "
                    f"VALUES ({lesson_id}, {unit_id}, {l_order}, {sql_str(lesson_title)}, {sql_str(lesson_type)}, {xp_reward});"
                )

                ex_order = 0
                # 4 MULTIPLE_CHOICE + 2 LISTENING + 1 MATCH_PAIRS (7 interactive questions per lesson)
                for idx_w, w in enumerate(batch[:4]):
                    ex_order += 1
                    stats["exercises"] += 1
                    correct_m = short_meaning(w["meaning_en"])
                    distractors = []
                    attempts = 0
                    while len(distractors) < 3 and attempts < 40:
                        attempts += 1
                        cand = short_meaning(rng.choice(recs)["meaning_en"])
                        if cand and cand != correct_m and cand not in distractors:
                            distractors.append(cand)
                    options = [correct_m] + distractors
                    rng.shuffle(options)

                    ex_type = "LISTENING" if idx_w in (1, 3) else "MULTIPLE_CHOICE"
                    prompt = (
                        "Nghe phát âm và chọn nghĩa đúng"
                        if ex_type == "LISTENING"
                        else "Chọn nghĩa đúng của từ tiếng Nhật sau"
                    )
                    payload = {
                        "displayText": w["word"],
                        "furigana": w["furigana_markup"],
                        "romaji": w["romaji"],
                        "ttsText": w["reading"],
                        "options": options,
                        "correctAnswer": correct_m,
                    }
                    lines.append(
                        f"INSERT INTO exercises (lesson_id, vocabulary_id, exercise_order, exercise_type, prompt, payload) "
                        f"VALUES ({lesson_id}, (SELECT id FROM vocabularies WHERE anki_guid = {sql_str(w['anki_guid'])} LIMIT 1), "
                        f"{ex_order}, {sql_str(ex_type)}, {sql_str(prompt)}, {sql_str(json.dumps(payload, ensure_ascii=False))});"
                    )

                # 1 MULTIPLE_CHOICE reverse (Meaning -> Japanese word)
                rev_w = batch[4]
                ex_order += 1
                stats["exercises"] += 1
                rev_distractors = []
                attempts = 0
                while len(rev_distractors) < 3 and attempts < 40:
                    attempts += 1
                    cand = rng.choice(recs)["word"]
                    if cand != rev_w["word"] and cand not in rev_distractors:
                        rev_distractors.append(cand)
                rev_opts = [rev_w["word"]] + rev_distractors
                rng.shuffle(rev_opts)
                rev_payload = {
                    "displayText": short_meaning(rev_w["meaning_en"]),
                    "ttsText": rev_w["reading"],
                    "options": rev_opts,
                    "correctAnswer": rev_w["word"],
                }
                lines.append(
                    f"INSERT INTO exercises (lesson_id, vocabulary_id, exercise_order, exercise_type, prompt, payload) "
                    f"VALUES ({lesson_id}, (SELECT id FROM vocabularies WHERE anki_guid = {sql_str(rev_w['anki_guid'])} LIMIT 1), "
                    f"{ex_order}, 'MULTIPLE_CHOICE', 'Chọn từ tiếng Nhật tương ứng với nghĩa sau', "
                    f"{sql_str(json.dumps(rev_payload, ensure_ascii=False))});"
                )

                # 1 MATCH_PAIRS using 5 words from this lesson
                ex_order += 1
                stats["exercises"] += 1
                pairs = [
                    {
                        "id": f"p{i+1}",
                        "jp": item["word"],
                        "reading": item["romaji"],
                        "vi": short_meaning(item["meaning_en"]),
                    }
                    for i, item in enumerate(batch[:5])
                ]
                lines.append(
                    f"INSERT INTO exercises (lesson_id, vocabulary_id, exercise_order, exercise_type, prompt, payload) "
                    f"VALUES ({lesson_id}, (SELECT id FROM vocabularies WHERE anki_guid = {sql_str(batch[0]['anki_guid'])} LIMIT 1), "
                    f"{ex_order}, 'MATCH_PAIRS', 'Nối 5 cặp từ tiếng Nhật và nghĩa tương ứng', "
                    f"{sql_str(json.dumps({'pairs': pairs}, ensure_ascii=False))});"
                )

    lines.append("SET FOREIGN_KEY_CHECKS = 1;")
    output_sql.write_text("\n".join(lines), encoding="utf-8")
    return stats
