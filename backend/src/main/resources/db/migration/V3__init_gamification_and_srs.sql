-- V3: Gamification, Lesson Sessions (Anti-Cheat), SRS, Leagues, Shop, Daily Quests

CREATE TABLE lesson_sessions (
    id CHAR(36) NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    lesson_id BIGINT UNSIGNED NOT NULL,
    status ENUM('IN_PROGRESS', 'COMPLETED', 'FAILED', 'ABANDONED') NOT NULL DEFAULT 'IN_PROGRESS',
    is_legendary BOOLEAN NOT NULL DEFAULT FALSE,
    total_questions INT NOT NULL,
    wrong_attempts INT NOT NULL DEFAULT 0,
    max_combo INT NOT NULL DEFAULT 0,
    xp_earned INT NOT NULL DEFAULT 0,
    started_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    completed_at DATETIME(6) NULL,
    PRIMARY KEY (id),
    KEY idx_lesson_sessions_user_status (user_id, status),
    CONSTRAINT fk_lesson_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_lesson_sessions_lesson FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE user_lesson_progress (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    lesson_id BIGINT UNSIGNED NOT NULL,
    status ENUM('LOCKED', 'ACTIVE', 'COMPLETED', 'LEGENDARY') NOT NULL DEFAULT 'ACTIVE',
    completed_count INT NOT NULL DEFAULT 0,
    best_accuracy DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    last_completed_at DATETIME(6) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_lesson_progress (user_id, lesson_id),
    CONSTRAINT fk_ulp_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_ulp_lesson FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE user_vocab_srs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    vocabulary_id BIGINT UNSIGNED NOT NULL,
    ease_factor DECIMAL(4,2) NOT NULL DEFAULT 2.50,
    interval_days INT NOT NULL DEFAULT 1,
    repetitions INT NOT NULL DEFAULT 0,
    lapses INT NOT NULL DEFAULT 0,
    next_review_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    last_reviewed_at DATETIME(6) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_vocab_srs (user_id, vocabulary_id),
    KEY idx_user_vocab_srs_due (user_id, next_review_at),
    CONSTRAINT fk_srs_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_srs_vocab FOREIGN KEY (vocabulary_id) REFERENCES vocabularies (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE league_rooms (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    tier ENUM('BRONZE', 'SILVER', 'GOLD', 'SAPPHIRE', 'RUBY', 'EMERALD', 'AMETHYST', 'PEARL', 'OBSIDIAN', 'DIAMOND') NOT NULL DEFAULT 'BRONZE',
    week_start_date DATE NOT NULL,
    is_closed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_league_rooms_week_tier (week_start_date, tier, is_closed)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE league_members (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    room_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    weekly_xp INT NOT NULL DEFAULT 0,
    final_rank INT NULL,
    outcome ENUM('PROMOTED', 'STAYED', 'DEMOTED') NULL,
    joined_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_league_member_room_user (room_id, user_id),
    KEY idx_league_members_room_xp (room_id, weekly_xp DESC),
    CONSTRAINT fk_lm_room FOREIGN KEY (room_id) REFERENCES league_rooms (id) ON DELETE CASCADE,
    CONSTRAINT fk_lm_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE shop_items (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(300) NOT NULL,
    gem_cost INT NOT NULL,
    max_quantity INT NOT NULL DEFAULT 5,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (id),
    UNIQUE KEY uk_shop_items_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE user_daily_quests (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    quest_date DATE NOT NULL,
    quest_type ENUM('EARN_XP', 'COMPLETE_LESSONS', 'PERFECT_LESSON', 'SRS_REVIEWS') NOT NULL,
    target_value INT NOT NULL,
    current_value INT NOT NULL DEFAULT 0,
    gem_reward INT NOT NULL DEFAULT 20,
    claimed BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_daily_quest (user_id, quest_date, quest_type),
    CONSTRAINT fk_udq_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Seed default Shop Items
INSERT INTO shop_items (code, name, description, gem_cost, max_quantity) VALUES
('STREAK_FREEZE', 'Đóng băng chuỗi (Streak Freeze)', 'Bảo vệ chuỗi ngày học (Streak) của bạn nếu bỏ lỡ 1 ngày.', 200, 2),
('REFILL_HEARTS', 'Hồi đầy tim (Refill Hearts)', 'Khôi phục lập tức đủ 5 tim để tiếp tục học không gián đoạn.', 350, 1);
