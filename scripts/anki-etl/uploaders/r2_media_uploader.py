"""Upload extracted Anki audio/images to Cloudflare R2 / AWS S3 with immutable cache headers."""

import hashlib
import os
import subprocess
from pathlib import Path
from typing import Optional

import boto3
from botocore.exceptions import ClientError


class R2MediaUploader:
    def __init__(self) -> None:
        self.bucket = os.environ["R2_BUCKET"]
        self.cdn_base = os.environ["CDN_BASE_URL"].rstrip("/")
        self.client = boto3.client(
            "s3",
            endpoint_url=os.environ["R2_ENDPOINT"],
            aws_access_key_id=os.environ["R2_ACCESS_KEY"],
            aws_secret_access_key=os.environ["R2_SECRET_KEY"],
            region_name="auto",
        )

    def _exists(self, key: str) -> bool:
        try:
            self.client.head_object(Bucket=self.bucket, Key=key)
            return True
        except ClientError:
            return False

    def _ensure_mp3(self, source_path: Path, original_name: str) -> Path:
        ext = Path(original_name).suffix.lower()
        if ext == ".mp3":
            return source_path
        mp3_path = source_path.with_suffix(".mp3")
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(source_path),
                "-ac",
                "1",
                "-b:a",
                "64k",
                str(mp3_path),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        return mp3_path

    def upload_audio(
        self,
        local_blob: Path,
        original_name: str,
        source_deck: str,
        jlpt_level: str,
    ) -> Optional[str]:
        if not local_blob.exists():
            return None
        file_hash = hashlib.sha1(original_name.encode("utf-8")).hexdigest()
        key = f"audio/{source_deck}/{jlpt_level}/{file_hash}.mp3"

        if not self._exists(key):
            mp3_path = self._ensure_mp3(local_blob, original_name)
            self.client.upload_file(
                str(mp3_path),
                self.bucket,
                key,
                ExtraArgs={
                    "ContentType": "audio/mpeg",
                    "CacheControl": "public, max-age=31536000, immutable",
                },
            )
        return f"{self.cdn_base}/{key}"

    def upload_image(
        self,
        local_blob: Path,
        original_name: str,
        source_deck: str,
    ) -> Optional[str]:
        if not local_blob.exists():
            return None
        file_hash = hashlib.sha1(original_name.encode("utf-8")).hexdigest()
        ext = Path(original_name).suffix.lower() or ".webp"
        content_type = "image/webp" if ext == ".webp" else "image/jpeg"
        key = f"images/{source_deck}/{file_hash}{ext}"

        if not self._exists(key):
            self.client.upload_file(
                str(local_blob),
                self.bucket,
                key,
                ExtraArgs={
                    "ContentType": content_type,
                    "CacheControl": "public, max-age=31536000, immutable",
                },
            )
        return f"{self.cdn_base}/{key}"
