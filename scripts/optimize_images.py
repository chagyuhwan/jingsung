#!/usr/bin/env python3
"""Optimize website images for web deployment."""

from __future__ import annotations

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "assets" / "images"
HERO_DIR = ROOT / "hero"

JPEG_RULES = {
    "business.jpg": 1920,
    "banner.jpg": 1920,
    "info.jpg": 1200,
    "highprecision.jpg": 1400,
    "centerless.jpg": 1400,
    "leaktester.jpg": 1400,
}

HERO_JPEG_RULES = {
    "hero.jpg": 1920,
    "about_hero.jpg": 1920,
    "product_hero.jpg": 1920,
    "cases_hero.jpg": 1920,
    "contact_hero.jpg": 1920,
}

PNG_RULES = {
    "hardmilling.png": 1200,
    "camslot.png": 1200,
    "logo.png": 400,
}

HERO_PNG_RULES = {
    "notice_hero.png": 1920,
}


def human_size(num_bytes: int) -> str:
    if num_bytes >= 1024 * 1024:
        return f"{num_bytes / (1024 * 1024):.2f} MB"
    return f"{num_bytes / 1024:.0f} KB"


def resize_if_needed(image: Image.Image, max_width: int) -> Image.Image:
    if image.width <= max_width:
        return image
    ratio = max_width / image.width
    new_size = (max_width, max(1, round(image.height * ratio)))
    return image.resize(new_size, Image.Resampling.LANCZOS)


def optimize_jpeg(path: Path, max_width: int, quality: int = 82) -> tuple[int, int]:
    before = path.stat().st_size
    with Image.open(path) as img:
        img = img.convert("RGB")
        img = resize_if_needed(img, max_width)
        img.save(path, format="JPEG", quality=quality, optimize=True, progressive=True)
    after = path.stat().st_size
    return before, after


def optimize_png(path: Path, max_width: int) -> tuple[int, int]:
    before = path.stat().st_size
    with Image.open(path) as img:
        img = resize_if_needed(img, max_width)
        if img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGBA" if "A" in img.getbands() else "RGB")
        img.save(path, format="PNG", optimize=True, compress_level=9)
    after = path.stat().st_size
    return before, after


def main() -> None:
    total_before = 0
    total_after = 0

    for name, max_width in JPEG_RULES.items():
        path = ROOT / name
        if not path.exists():
            print(f"SKIP missing: {name}")
            continue
        before, after = optimize_jpeg(path, max_width)
        total_before += before
        total_after += after
        print(f"JPEG {name}: {human_size(before)} -> {human_size(after)}")

    for name, max_width in HERO_JPEG_RULES.items():
        path = HERO_DIR / name
        if not path.exists():
            print(f"SKIP missing: hero/{name}")
            continue
        before, after = optimize_jpeg(path, max_width)
        total_before += before
        total_after += after
        print(f"JPEG hero/{name}: {human_size(before)} -> {human_size(after)}")

    for name, max_width in PNG_RULES.items():
        path = ROOT / name
        if not path.exists():
            print(f"SKIP missing: {name}")
            continue
        before, after = optimize_png(path, max_width)
        total_before += before
        total_after += after
        print(f"PNG  {name}: {human_size(before)} -> {human_size(after)}")

    for name, max_width in HERO_PNG_RULES.items():
        path = HERO_DIR / name
        if not path.exists():
            print(f"SKIP missing: hero/{name}")
            continue
        before, after = optimize_png(path, max_width)
        total_before += before
        total_after += after
        print(f"PNG  hero/{name}: {human_size(before)} -> {human_size(after)}")

    print(f"TOTAL: {human_size(total_before)} -> {human_size(total_after)}")


if __name__ == "__main__":
    main()
