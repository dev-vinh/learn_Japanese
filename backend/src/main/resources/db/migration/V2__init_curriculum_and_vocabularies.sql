-- V2: Curriculum, Vocabularies (Anki-optimized), and Exercises

CREATE TABLE vocabularies (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    anki_guid VARCHAR(64) NOT NULL,
    source_deck VARCHAR(100) NOT NULL DEFAULT 'open-anki-jlpt',
    jlpt_level ENUM('N5', 'N4', 'N3', 'N2', 'N1') NOT NULL,
    word VARCHAR(100) NOT NULL,
    reading VARCHAR(150) NOT NULL,
    furigana_markup VARCHAR(255) NULL,
    romaji VARCHAR(150) NULL,
    meaning_en TEXT NULL,
    meaning_vi TEXT NULL,
    part_of_speech VARCHAR(50) NULL,
    audio_url VARCHAR(500) NULL,
    image_url VARCHAR(500) NULL,
    example_sentence_jp TEXT NULL,
    example_sentence_vi TEXT NULL,
    example_audio_url VARCHAR(500) NULL,
    tags JSON NULL,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_vocabularies_anki_guid (anki_guid),
    KEY idx_vocabularies_jlpt_level (jlpt_level),
    KEY idx_vocabularies_word_reading (word, reading)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE jlpt_levels (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code ENUM('N5', 'N4', 'N3', 'N2', 'N1') NOT NULL,
    title VARCHAR(100) NOT NULL,
    description TEXT NULL,
    display_order INT NOT NULL,
    default_furigana BOOLEAN NOT NULL DEFAULT TRUE,
    default_romaji BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (id),
    UNIQUE KEY uk_jlpt_levels_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE units (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    jlpt_level_id BIGINT UNSIGNED NOT NULL,
    unit_number INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    description VARCHAR(500) NULL,
    theme_color VARCHAR(20) NOT NULL DEFAULT '#58CC02',
    guidebook_markdown TEXT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_units_level_number (jlpt_level_id, unit_number),
    CONSTRAINT fk_units_jlpt_level FOREIGN KEY (jlpt_level_id) REFERENCES jlpt_levels (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE lessons (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    unit_id BIGINT UNSIGNED NOT NULL,
    lesson_order INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    lesson_type ENUM('STANDARD', 'STORY', 'REVIEW', 'CHECKPOINT') NOT NULL DEFAULT 'STANDARD',
    xp_reward INT NOT NULL DEFAULT 15,
    legendary_gem_cost INT NOT NULL DEFAULT 100,
    PRIMARY KEY (id),
    UNIQUE KEY uk_lessons_unit_order (unit_id, lesson_order),
    CONSTRAINT fk_lessons_unit FOREIGN KEY (unit_id) REFERENCES units (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE exercises (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    lesson_id BIGINT UNSIGNED NOT NULL,
    vocabulary_id BIGINT UNSIGNED NULL,
    exercise_order INT NOT NULL,
    exercise_type ENUM('WORD_BANK', 'MATCH_PAIRS', 'LISTENING', 'FILL_BLANK', 'MULTIPLE_CHOICE', 'SPEAKING') NOT NULL,
    prompt VARCHAR(500) NOT NULL,
    payload JSON NOT NULL,
    PRIMARY KEY (id),
    KEY idx_exercises_lesson_order (lesson_id, exercise_order),
    CONSTRAINT fk_exercises_lesson FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE,
    CONSTRAINT fk_exercises_vocabulary FOREIGN KEY (vocabulary_id) REFERENCES vocabularies (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Seed JLPT Levels (N5 -> N1)
INSERT INTO jlpt_levels (code, title, description, display_order, default_furigana, default_romaji) VALUES
('N5', 'JLPT N5 — Nhập môn', 'Chữ cái Hiragana, Katakana, giao tiếp cơ bản hàng ngày và ~800 từ vựng thiết yếu.', 1, TRUE, TRUE),
('N4', 'JLPT N4 — Sơ cấp', 'Mở rộng ngữ pháp hội thoại, thể động từ, ~1.500 từ vựng và 300 chữ Kanji.', 2, TRUE, FALSE),
('N3', 'JLPT N3 — Trung cấp', 'Đọc hiểu báo chí đơn giản, giao tiếp tự nhiên, ~3.700 từ vựng và 650 chữ Kanji.', 3, FALSE, FALSE),
('N2', 'JLPT N2 — Trung cao cấp', 'Tiếng Nhật công sở, tin tức, ~6.000 từ vựng và 1.000 chữ Kanji.', 4, FALSE, FALSE),
('N1', 'JLPT N1 — Cao cấp', 'Thành thạo tiếng Nhật học thuật & chuyên môn, ~10.000 từ vựng và 2.000+ Kanji.', 5, FALSE, FALSE);

-- Seed N5 Units
INSERT INTO units (jlpt_level_id, unit_number, title, description, theme_color) VALUES
((SELECT id FROM jlpt_levels WHERE code = 'N5'), 1, 'Chào hỏi & Giới thiệu bản thân', 'Học các câu chào cơ bản, tự giới thiệu tên và quốc tịch.', '#58CC02'),
((SELECT id FROM jlpt_levels WHERE code = 'N5'), 2, 'Đồ ăn & Gọi món', 'Từ vựng món ăn quen thuộc, trợ từ を và động từ 食べる・飲む.', '#1CB0F6'),
((SELECT id FROM jlpt_levels WHERE code = 'N5'), 3, 'Thời gian & Lịch trình hàng ngày', 'Nói giờ giấc, các buổi trong ngày và thói quen sinh hoạt.', '#CE82FF');

-- Seed N5 Lessons for Unit 1 & Unit 2
INSERT INTO lessons (unit_id, lesson_order, title, lesson_type, xp_reward) VALUES
((SELECT id FROM units WHERE unit_number = 1 LIMIT 1), 1, 'Xin chào & Tạm biệt', 'STANDARD', 15),
((SELECT id FROM units WHERE unit_number = 1 LIMIT 1), 2, 'Cảm ơn & Xin lỗi', 'STANDARD', 15),
((SELECT id FROM units WHERE unit_number = 1 LIMIT 1), 3, 'Giới thiệu bản thân', 'STANDARD', 15),
((SELECT id FROM units WHERE unit_number = 1 LIMIT 1), 4, 'Ôn tập Unit 1', 'REVIEW', 20),
((SELECT id FROM units WHERE unit_number = 2 LIMIT 1), 1, 'Cơm, nước và trà', 'STANDARD', 15),
((SELECT id FROM units WHERE unit_number = 2 LIMIT 1), 2, 'Gọi món ở nhà hàng', 'STANDARD', 15);

-- Seed starter N5 vocabularies
INSERT INTO vocabularies (anki_guid, source_deck, jlpt_level, word, reading, furigana_markup, romaji, meaning_en, meaning_vi, part_of_speech, example_sentence_jp, example_sentence_vi, tags, is_verified) VALUES
('seed-n5-konnichiwa', 'seed-n5', 'N5', 'こんにちは', 'こんにちは', 'こんにちは', 'konnichiwa', 'hello; good afternoon', 'Xin chào (buổi trưa/chiều)', 'expression', 'こんにちは、たなかさん。', 'Xin chào anh Tanaka.', JSON_ARRAY('JLPT_N5', 'greeting'), TRUE),
('seed-n5-arigatou', 'seed-n5', 'N5', 'ありがとう', 'ありがとう', 'ありがとう', 'arigatou', 'thank you', 'Cảm ơn', 'expression', 'ありがとうございます。', 'Xin chân thành cảm ơn.', JSON_ARRAY('JLPT_N5', 'greeting'), TRUE),
('seed-n5-ohayou', 'seed-n5', 'N5', 'おはよう', 'おはよう', 'おはよう', 'ohayou', 'good morning', 'Chào buổi sáng', 'expression', 'おはようございます。', 'Chào buổi sáng (lịch sự).', JSON_ARRAY('JLPT_N5', 'greeting'), TRUE),
('seed-n5-taberu', 'seed-n5', 'N5', '食べる', 'たべる', '食[た]べる', 'taberu', 'to eat', 'Ăn', 'verb_ichidan', 'すしを食べます。', 'Tôi ăn sushi.', JSON_ARRAY('JLPT_N5', 'food', 'verb'), TRUE),
('seed-n5-nomu', 'seed-n5', 'N5', '飲む', 'のむ', '飲[の]む', 'nomu', 'to drink', 'Uống', 'verb_godan', 'お茶を飲みます。', 'Tôi uống trà.', JSON_ARRAY('JLPT_N5', 'food', 'verb'), TRUE),
('seed-n5-mizu', 'seed-n5', 'N5', '水', 'みず', '水[みず]', 'mizu', 'water', 'Nước lọc', 'noun', '水をください。', 'Cho tôi một ly nước.', JSON_ARRAY('JLPT_N5', 'food', 'noun'), TRUE);

-- Seed starter exercises for Lesson 1
INSERT INTO exercises (lesson_id, vocabulary_id, exercise_order, exercise_type, prompt, payload) VALUES
(1, (SELECT id FROM vocabularies WHERE anki_guid = 'seed-n5-konnichiwa'), 1, 'MULTIPLE_CHOICE', 'Chọn nghĩa đúng của từ sau',
 JSON_OBJECT('displayText', 'こんにちは', 'furigana', 'こんにちは', 'romaji', 'konnichiwa', 'options', JSON_ARRAY('Xin chào', 'Tạm biệt', 'Cảm ơn', 'Xin lỗi'), 'correctAnswer', 'Xin chào')),
(1, (SELECT id FROM vocabularies WHERE anki_guid = 'seed-n5-ohayou'), 2, 'LISTENING', 'Nghe và chọn đáp án đúng',
 JSON_OBJECT('displayText', 'おはようございます', 'furigana', 'おはようございます', 'romaji', 'ohayou gozaimasu', 'ttsText', 'おはようございます', 'options', JSON_ARRAY('Chào buổi sáng', 'Chúc ngủ ngon', 'Cảm ơn nhiều', 'Hẹn gặp lại'), 'correctAnswer', 'Chào buổi sáng')),
(1, (SELECT id FROM vocabularies WHERE anki_guid = 'seed-n5-taberu'), 3, 'WORD_BANK', 'Dịch sang tiếng Nhật: "Tôi ăn sushi"',
 JSON_OBJECT('sourceSentence', 'Tôi ăn sushi', 'tokens', JSON_ARRAY('すし', 'を', '食べます', '飲みます', '水'), 'correctTokens', JSON_ARRAY('すし', 'を', '食べます'), 'furigana', 'すしを食[た]べます', 'romaji', 'sushi o tabemasu')),
(1, (SELECT id FROM vocabularies WHERE anki_guid = 'seed-n5-mizu'), 4, 'FILL_BLANK', 'Điền trợ từ thích hợp vào chỗ trống',
 JSON_OBJECT('sentenceBefore', '水', 'sentenceAfter', '飲みます。', 'furiganaBefore', '水[みず]', 'furiganaAfter', '飲[の]みます。', 'translation', 'Tôi uống nước.', 'options', JSON_ARRAY('を', 'は', 'に', 'で'), 'correctAnswer', 'を')),
(1, (SELECT id FROM vocabularies WHERE anki_guid = 'seed-n5-arigatou'), 5, 'MATCH_PAIRS', 'Nối các cặp từ tiếng Nhật và nghĩa tiếng Việt',
 JSON_OBJECT('pairs', JSON_ARRAY(
   JSON_OBJECT('id', 'p1', 'jp', 'こんにちは', 'reading', 'konnichiwa', 'vi', 'Xin chào'),
   JSON_OBJECT('id', 'p2', 'jp', 'ありがとう', 'reading', 'arigatou', 'vi', 'Cảm ơn'),
   JSON_OBJECT('id', 'p3', 'jp', 'おはよう', 'reading', 'ohayou', 'vi', 'Chào buổi sáng'),
   JSON_OBJECT('id', 'p4', 'jp', '水', 'reading', 'mizu', 'vi', 'Nước'),
   JSON_OBJECT('id', 'p5', 'jp', '食べる', 'reading', 'taberu', 'vi', 'Ăn')
 )));
