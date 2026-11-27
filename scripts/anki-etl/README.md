# Anki ETL Pipeline (`scripts/anki-etl`)

Công cụ nội bộ bóc tách từ vựng chuẩn JLPT từ `open-anki-jlpt-decks` (CSV) và các bộ deck `.apkg` (audio bản xứ `.mp3`, hình ảnh, câu ví dụ), upload media lên **Cloudflare R2 / AWS S3** và nạp idempotent vào **MySQL 8.0**.

## Cài đặt
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp config.env.example config.env
```
*(Cần cài `ffmpeg` nếu bộ `.apkg` chứa file `.ogg` hoặc `.wav` để tự động chuyển sang `.mp3` 64–96kbps mono).*

## Quy trình chạy chuẩn (Idempotent)

### Bước 1: Import bộ từ vựng lõi từ CSV (`open-anki-jlpt-decks`)
```bash
python main.py import-csv --level N5 --file raw-data/n5.csv
python main.py import-csv --level N4 --file raw-data/n4.csv
```

### Bước 2: Bóc tách `.apkg`, upload media lên R2 & merge vào MySQL
```bash
python main.py import-apkg \
  --file raw-data/core-2k-6k.apkg \
  --mapping mappings/core-2k-6k.json
```
Thêm cờ `--dry-run` để kiểm tra dữ liệu đã làm sạch mà không ghi vào MySQL hay R2.
