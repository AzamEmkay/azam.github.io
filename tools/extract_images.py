#!/usr/bin/env python3
"""Move images embedded in data/projects.json out into assets/work/.

Run from anywhere:   python tools/extract_images.py
A backup of the original JSON is written next to the repo folder (not inside
it, so it can't be committed by accident).
"""
import base64
import hashlib
import json
import re
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "projects.json"
OUT = ROOT / "assets" / "work"
DATA_URI = re.compile(r"^data:image/(jpeg|png|gif|webp);base64,(.+)$", re.S)
EXT = {"jpeg": "jpg", "png": "png", "gif": "gif", "webp": "webp"}


def main():
    original = DATA.read_bytes()
    db = json.loads(original.decode("utf-8-sig"))
    OUT.mkdir(parents=True, exist_ok=True)
    count = 0

    def convert(value, name):
        nonlocal count
        if isinstance(value, dict):
            return {k: convert(v, name) for k, v in value.items()}
        if isinstance(value, list):
            return [convert(v, name) for v in value]
        if not isinstance(value, str):
            return value
        match = DATA_URI.match(value)
        if not match:
            return value
        blob = base64.b64decode(match.group(2))
        digest = hashlib.sha1(blob).hexdigest()[:8]
        path = OUT / f"{name}-{digest}.{EXT[match.group(1)]}"
        path.write_bytes(blob)
        count += 1
        return path.relative_to(ROOT).as_posix()

    for key in list(db):
        if key == "projects":
            db[key] = [
                convert(p, re.sub(r"[^A-Za-z0-9_-]+", "-", str(p.get("id") or "project")))
                for p in db[key]
            ]
        else:
            db[key] = convert(db[key], key)

    if not count:
        print("No embedded images found. Nothing changed.")
        return

    backup = ROOT.parent / f"projects.backup-{time.strftime('%Y%m%d-%H%M%S')}.json"
    backup.write_bytes(original)
    text = json.dumps(db, indent=2, ensure_ascii=False)
    DATA.write_text(text, encoding="utf-8", newline="\n")

    print(f"Moved {count} images into assets/work/")
    print(f"projects.json: {len(original) / 1e6:.2f} MB -> {len(text.encode()) / 1e6:.2f} MB")
    print(f"Backup of the original: {backup}")


if __name__ == "__main__":
    main()
