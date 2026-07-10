#!/usr/bin/env python3
"""Inject Open Graph and favicon tags into HTML pages."""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

ICON_BLOCK = """  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/images/favicon-32.png">
  <link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png">"""

OG_BLOCK = """  <meta property="og:type" content="website">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:site_name" content="(주)진성플랜트">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{description}">
  <meta property="og:image" content="/assets/images/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{title}">
  <meta name="twitter:description" content="{description}">
  <meta name="twitter:image" content="/assets/images/og-image.png">"""

OLD_ICON = '<link rel="icon" href="/favicon.ico" type="image/x-icon">'


def extract(content: str, pattern: str) -> str:
    match = re.search(pattern, content, re.S)
    if not match:
        raise ValueError(f"Pattern not found: {pattern}")
    return match.group(1).strip()


def update_file(path: Path) -> None:
    content = path.read_text(encoding="utf-8")
    if "og:image" in content and "apple-touch-icon" in content:
        return

    title = extract(content, r"<title>(.*?)</title>")
    description = extract(content, r'<meta name="description" content="(.*?)"')
    og = OG_BLOCK.format(title=title, description=description)

    if OLD_ICON in content:
        content = content.replace(OLD_ICON, ICON_BLOCK)
    elif ICON_BLOCK not in content:
        raise ValueError(f"Missing favicon tag in {path}")

    if "og:image" not in content:
        content = content.replace(
            f'  <meta name="description" content="{description}">',
            f'  <meta name="description" content="{description}">\n{og}',
            1,
        )

    path.write_text(content, encoding="utf-8")
    print(f"Updated: {path.relative_to(ROOT)}")


def main() -> None:
    for path in ROOT.rglob("*.html"):
        if ".git" in path.parts:
            continue
        update_file(path)


if __name__ == "__main__":
    main()
