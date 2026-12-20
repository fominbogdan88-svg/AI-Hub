#!/usr/bin/env python3
"""
Сборка приватного архива dist/AI-Hub-Giga-Check.zip (AI Hub v2.2.0-rc2).

Включает ТОЛЬКО файлы модуля в корне архива:
- index.py
- config.py
- errors.py
- client.py
- auth.py
- connection.py
- requirements.txt

Никаких .env, секретов, extra CA, __pycache__, .pyc или вложенных папок.
"""

import hashlib
import os
import re
import sys
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "cloud" / "gigachat"
DIST_DIR = ROOT / "dist"
OUTPUT_ZIP = DIST_DIR / "AI-Hub-Giga-Check.zip"

REQUIRED_FILES = (
    "index.py",
    "config.py",
    "errors.py",
    "client.py",
    "auth.py",
    "connection.py",
    "requirements.txt",
)

FORBIDDEN_PATTERNS = (
    re.compile(r"chat/completions"),
    re.compile(r"/embeddings"),
    re.compile(r"CERT_NONE"),
    re.compile(r"check_hostname\s*=\s*False"),
    re.compile(r"AIzaSy[a-zA-Z0-9_-]{20,}"),
    re.compile(r"sk-[a-zA-Z0-9]{20,}"),
    re.compile(r"[0-9]{8,11}:[A-Za-z0-9_-]{30,}"),
    re.compile(r"1NWjx5vujTUMhETJLL9jlivxQJVmuHAAj11sLmidspwA"),
)


def main():
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    for name in REQUIRED_FILES:
        file_path = SRC_DIR / name
        if not file_path.is_file():
            print(f"ERROR: missing {file_path}", file=sys.stderr)
            return 1
        content = file_path.read_text(encoding="utf-8")
        for pat in FORBIDDEN_PATTERNS:
            if pat.search(content):
                print(f"ERROR: forbidden pattern {pat.pattern!r} found in {name}", file=sys.stderr)
                return 1

    with zipfile.ZipFile(OUTPUT_ZIP, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for name in REQUIRED_FILES:
            zf.write(SRC_DIR / name, arcname=name)

    with zipfile.ZipFile(OUTPUT_ZIP, "r") as zf:
        bad = zf.testzip()
        if bad is not None:
            print(f"ERROR: corrupted archive entry {bad}", file=sys.stderr)
            return 1
        names = tuple(zf.namelist())
        if names != REQUIRED_FILES:
            print(f"ERROR: unexpected archive entries: {names}", file=sys.stderr)
            return 1

        # Проверяем чистый импорт из корня распакованного архива
        with tempfile.TemporaryDirectory() as tmp:
            zf.extractall(tmp)
            env_check = (
                "import sys; sys.path.insert(0, %r); "
                "import index; assert callable(index.handler)"
            ) % tmp
            rc = os.system(f"{sys.executable} -c \"{env_check}\"")
            if rc != 0:
                print("ERROR: failed importing index.handler from extracted archive", file=sys.stderr)
                return 1

    raw = OUTPUT_ZIP.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    print("AI Hub Giga Check: BUILD OK")
    print(f"File: {OUTPUT_ZIP.name}")
    print(f"Size: {len(raw)} bytes")
    print(f"SHA256: {digest}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
