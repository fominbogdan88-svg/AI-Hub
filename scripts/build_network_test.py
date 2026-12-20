#!/usr/bin/env python3
"""Сборка dist/AI-Hub-Network-Test.zip для приватного запуска в Yandex Cloud Functions."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
import hashlib

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "cloud" / "diagnostics"
DIST = ROOT / "dist"
OUTPUT = DIST / "AI-Hub-Network-Test.zip"

FILES = (
    "index.py",
    "network_probe.py",
    "requirements.txt",
)


def build():
    DIST.mkdir(parents=True, exist_ok=True)

    for name in FILES:
        source_file = SOURCE / name
        if not source_file.is_file():
            raise FileNotFoundError(f"Missing build file: {name}")

    with ZipFile(OUTPUT, mode="w", compression=ZIP_DEFLATED) as archive:
        for name in FILES:
            archive.write(SOURCE / name, arcname=name)

    with ZipFile(OUTPUT, "r") as archive:
        names = set(archive.namelist())
        if names != set(FILES):
            raise RuntimeError("Unexpected files in archive")
        if archive.testzip() is not None:
            raise RuntimeError("Corrupted ZIP archive")

    digest = hashlib.sha256(OUTPUT.read_bytes()).hexdigest()
    print("AI Hub Network Test: BUILD OK")
    print(f"File: {OUTPUT.name}")
    print(f"Size: {OUTPUT.stat().st_size} bytes")
    print(f"SHA256: {digest}")


if __name__ == "__main__":
    build()
