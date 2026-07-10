#!/usr/bin/env python3
"""Generate OG preview image and favicon assets from logo.png."""

from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LOGO_PATH = ROOT / "assets" / "images" / "logo.png"
IMAGES_DIR = ROOT / "assets" / "images"
FAVICON_PATH = ROOT / "favicon.ico"

OG_SIZE = (1200, 630)
OG_BG = (255, 255, 255)
OG_MAX_WIDTH = 920
OG_MAX_HEIGHT = 320

FAVICON_SIZES = (16, 32, 48)
APPLE_TOUCH_SIZE = 180


def load_logo() -> Image.Image:
    return Image.open(LOGO_PATH).convert("RGBA")


def fit_logo(logo: Image.Image, max_width: int, max_height: int) -> Image.Image:
    ratio = min(max_width / logo.width, max_height / logo.height)
    size = (max(1, int(logo.width * ratio)), max(1, int(logo.height * ratio)))
    return logo.resize(size, Image.Resampling.LANCZOS)


def paste_centered(canvas: Image.Image, logo: Image.Image) -> None:
    x = (canvas.width - logo.width) // 2
    y = (canvas.height - logo.height) // 2
    canvas.paste(logo, (x, y), logo)


def make_og_image(logo: Image.Image) -> Image.Image:
    canvas = Image.new("RGB", OG_SIZE, OG_BG)
    resized = fit_logo(logo, OG_MAX_WIDTH, OG_MAX_HEIGHT)
    paste_centered(canvas, resized)
    return canvas


def make_square_icon(logo: Image.Image, size: int) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), (*OG_BG, 255))
    max_dim = int(size * 0.82)
    resized = fit_logo(logo, max_dim, max_dim)
    paste_centered(canvas, resized)
    return canvas.convert("RGB")


def main() -> None:
    logo = load_logo()

    og_image = make_og_image(logo)
    og_path = IMAGES_DIR / "og-image.png"
    og_image.save(og_path, format="PNG", optimize=True)

    icons = [make_square_icon(logo, size) for size in FAVICON_SIZES]
    icons[0].save(
        FAVICON_PATH,
        format="ICO",
        sizes=[(size, size) for size in FAVICON_SIZES],
        append_images=icons[1:],
    )

    favicon_32 = make_square_icon(logo, 32)
    favicon_32.save(IMAGES_DIR / "favicon-32.png", format="PNG", optimize=True)

    apple_touch = make_square_icon(logo, APPLE_TOUCH_SIZE)
    apple_touch.save(IMAGES_DIR / "apple-touch-icon.png", format="PNG", optimize=True)

    print(f"Created: {og_path}")
    print(f"Created: {FAVICON_PATH}")
    print(f"Created: {IMAGES_DIR / 'favicon-32.png'}")
    print(f"Created: {IMAGES_DIR / 'apple-touch-icon.png'}")


if __name__ == "__main__":
    main()
