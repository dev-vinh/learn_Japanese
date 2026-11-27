# 🇯🇵 Nihongo Platform — Website Học Tiếng Nhật Chuẩn JLPT (N5 – N1)

Nền tảng học tiếng Nhật tương tác theo mô hình **Duolingo**, xây dựng chuẩn hóa từ **JLPT N5 đến N1**, tích hợp Gamification chống gian lận ở Backend, hệ thống ôn tập ngắt quãng **SRS (SM-2 / FSRS)** và pipeline ETL tự động bóc tách dữ liệu từ hệ sinh thái **Anki** (`open-anki-jlpt-decks` CSV + `.apkg`).

---

## ✨ Tính năng nổi bật

- **Lộ trình học dạng rắn (Snake Learning Path):** Phân cấp `Section (N5 → N1)` → `Unit` → `Lesson Node` với các trạng thái `LOCKED` (có *Jump Here*), `ACTIVE`, `COMPLETED`, `LEGENDARY`.
- **Tab Chữ cái (Characters):** Học **Hiragana**, **Katakana** và **Kanji** (âm On/Kun, nghĩa, số nét, phát âm).
- **Hỗ trợ đọc tiếng Nhật (Reading Aids):** Bật/tắt **Furigana** (`<ruby>`) và **Romaji** trực tiếp trong khi làm bài.
- **Trình làm bài chuẩn Duolingo (Lesson Player):**
  - **Cơ chế Mistake Queue:** Câu trả lời sai được đẩy xuống cuối hàng đợi; thanh tiến độ chỉ tăng khi trả lời đúng và bài học chỉ hoàn thành khi đạt 100%.
  - **6 dạng bài tập tương tác:** `WORD_BANK`, `MATCH_PAIRS`, `LISTENING` (có nút nghe chậm `0.6x` 🐢 và thường `1.0x`), `FILL_BLANK`, `MULTIPLE_CHOICE`, `SPEAKING` (Web Speech API `ja-JP` + nút *"Hiện không thể nói"* ẩn 15 phút).
  - **Preload Audio** trước khi vào bài để độ trễ phát âm ~0ms, hỗ trợ phím tắt `1–4` & `Enter`.
- **Gamification & Anti-Cheat (Xử lý 100% ở Backend):**
  - **Hearts (Tim):** Tối đa 5 tim, tự hồi 1 tim mỗi 4 giờ bằng *Lazy Calculation*.
  - **Streak:** Tính theo múi giờ thực của người dùng (`ZoneId`), hỗ trợ *Streak Freeze*.
  - **XP, Combo & Gems Shop:** Chống race condition bằng `@Transactional` + Optimistic Locking (`@Version`).
  - **Weekly Leagues:** Phòng 30 người (`BRONZE` → `DIAMOND`), tự động chốt hạng lúc `00:00` thứ Hai hàng tuần.
  - **SRS (Spaced Repetition):** Tự động lên lịch ôn tập các từ vựng/Kanji hay làm sai.
- **Anki Data Pipeline (`scripts/anki-etl`):** Bóc tách CSV & `.apkg` (hỗ trợ giải nén `zstd` cho `.anki21b`), làm sạch HTML/Furigana, chuyển đổi audio sang `.mp3`, upload lên **Cloudflare R2 / AWS S3** và nạp idempotent vào MySQL.

---

## 🛠️ Tech Stack

| Thành phần | Công nghệ |
| :--- | :--- |
| **Frontend** | React 18, TypeScript (Strict), Vite, Tailwind CSS, Framer Motion, TanStack Query, Zustand, React Router v6 |
| **Backend** | Java 21 (LTS), Spring Boot 3.x, Spring Security 6 (JWT), Spring Data JPA, Flyway, MapStruct, Jakarta Validation |
| **Database** | MySQL 8.0 (`utf8mb4` / `utf8mb4_0900_ai_ci`, lưu thời gian chuẩn `UTC`) |
| **Media Storage** | Cloudflare R2 / AWS S3 + CDN (`Cache-Control: immutable`) |
| **Data Pipeline** | Python 3.10+, SQLite, `zstandard`, `boto3`, `ffmpeg`, `mysql-connector-python` |
| **Deployment** | Docker Compose, Caddy / Nginx + Certbot, Cloudflare DNS |

---

## 📁 Cấu trúc thư mục

```text
learn_Japanese/
├── frontend/                   # ReactJS + TypeScript + Vite
│   └── src/
│       ├── assets/             # SFX, icons, mascots
│       ├── config/             # env.ts, axios.ts, routes.tsx
│       ├── features/           # auth/, characters/, curriculum/, gamification/, lesson-player/, srs/
│       ├── shared/             # components/ (FuriganaText, Button...), hooks/, utils/, types/
│       └── App.tsx
├── backend/                    # Spring Boot (Java 21)
│   └── src/main/
│       ├── java/com/nihongo/platform/
│       │   ├── common/         # config/, exception/, response/, utils/
│       │   └── modules/        # auth/, user/, curriculum/, learning/, gamification/, srs/
│       └── resources/
│           └── db/migration/   # Flyway SQL migrations (V1, V2, V3...)
├── scripts/
│   └── anki-etl/               # Tool bóc tách CSV & .apkg nạp vào MySQL + R2/S3
│       ├── raw-data/           # (Gitignored) Chứa file .csv và .apkg tải về
│       ├── mappings/           # File JSON ánh xạ trường cho từng bộ deck .apkg
│       ├── parsers/            # csv_parser.py, apkg_extractor.py, html_cleaner.py
│       ├── uploaders/          # r2_media_uploader.py, mysql_seeder.py
│       ├── config.env.example
│       └── README.md
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🚀 Hướng dẫn chạy dự án (Local Development)

### 1. Cấu hình biến môi trường
```bash
cp .env.example .env
# Chỉnh sửa DB_PASSWORD, JWT_SECRET và thông tin Cloudflare R2 (nếu dùng)
```

### 2. Chạy toàn bộ hệ thống bằng Docker Compose
```bash
docker compose up -d --build
```
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8080/api/v1
- **MySQL 8.0:** `localhost:3306`

### 3. Chạy riêng từng service khi phát triển

#### MySQL (qua Docker)
```bash
docker compose up -d mysql
```

#### Backend (Spring Boot - yêu cầu Java 21 & Maven)
```bash
cd backend
mvn spring-boot:run
```
> Flyway sẽ tự động chạy các migration `V1`, `V2`, `V3` và nạp dữ liệu mẫu JLPT N5 khi khởi động.

#### Frontend (React + Vite - yêu cầu Node.js 20+)
```bash
cd frontend
npm install
npm run dev
```
Truy cập: http://localhost:5173

---

## 📦 Nạp dữ liệu từ vựng từ Anki (ETL Pipeline)

Chi tiết xem tại [scripts/anki-etl/README.md](./scripts/anki-etl/README.md). Tóm tắt nhanh:
```bash
cd scripts/anki-etl
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp config.env.example config.env

# Luồng 1: Import bộ từ vựng lõi chuẩn JLPT từ open-anki-jlpt-decks CSV
python main.py import-csv --level N5 --file raw-data/n5.csv

# Luồng 2: Bóc tách .apkg (audio + ảnh + câu ví dụ), upload R2 và merge vào MySQL
python main.py import-apkg --file raw-data/core-2k-6k.apkg --mapping mappings/core-2k-6k.json
```

---

## 🔌 REST API chính (`/api/v1`)

| Method | Endpoint | Mô tả |
| :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Đăng ký tài khoản mới |
| `POST` | `/api/v1/auth/login` | Đăng nhập & nhận JWT Access/Refresh Token |
| `GET` | `/api/v1/jlpt-levels/{levelCode}/path` | Lấy lộ trình Snake Learning Path theo cấp độ (`N5`–`N1`) |
| `GET` | `/api/v1/characters` | Lấy bảng chữ cái Hiragana, Katakana & Kanji |
| `POST` | `/api/v1/lessons/{lessonId}/sessions` | Khởi tạo phiên làm bài (kiểm tra Tim & trả danh sách câu hỏi) |
| `POST` | `/api/v1/lesson-sessions/{sessionId}/complete` | Xác thực kết quả, cộng XP/Combo, cập nhật Streak & SRS |
| `GET` | `/api/v1/srs/due-reviews` | Lấy danh sách từ vựng/Kanji đến hạn ôn tập SRS |
| `POST` | `/api/v1/shop/items/{itemId}/purchase` | Mua vật phẩm bằng Gems (Optimistic Locking) |
| `GET` | `/api/v1/leagues/current` | Xem bảng xếp hạng phòng 30 người tuần hiện tại |

---

## 🌿 Quy chuẩn Git & Commit

- **Nhánh:** `main` (production), `develop` (tích hợp), `feat/<module>-<mo-ta>`, `fix/<module>-<mo-ta>`.
- **Conventional Commits:**
  - `feat(lesson): implement 0.6x slow playback for listening exercise`
  - `fix(gamification): prevent race condition on gems purchase`
  - `chore(db): add flyway V2 migration for vocabularies table`

---

## 📄 Bản quyền & Ghi công (Attribution)

- Dữ liệu từ vựng tham chiếu từ các nguồn mở **JMdict/EDICT**, **Tatoeba**, và **open-anki-jlpt-decks** theo giấy phép **CC-BY-SA**.
- Không lưu trữ các file `.apkg` bản quyền thương mại trong repository (thư mục `scripts/anki-etl/raw-data/` luôn được gitignore).
