"""Replace header community nav with notice nav across source HTML files."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = {"dist", "public", "node_modules", "admin"}

old_patterns = [
    re.compile(
        r'<li><a href="[^"]*contact/index\.html" class="header__link" data-i18n="nav\.community">커뮤니티</a></li>'
    ),
    re.compile(
        r'<li><a href="index\.html" class="header__link" data-i18n="nav\.community">커뮤니티</a></li>'
    ),
]

for path in ROOT.rglob("*.html"):
    if any(part in SKIP for part in path.parts):
        continue

    rel = path.relative_to(ROOT).as_posix()
    if rel == "index.html":
        new_link = '<li><a href="notice/index.html" class="header__link" data-i18n="nav.notice">공지사항</a></li>'
    else:
        prefix = "../" if path.parent != ROOT else ""
        new_link = (
            f'<li><a href="{prefix}notice/index.html" class="header__link" '
            f'data-i18n="nav.notice">공지사항</a></li>'
        )

    text = path.read_text(encoding="utf-8")
    updated = text
    count = 0
    for pattern in old_patterns:
        updated, n = pattern.subn(new_link, updated)
        count += n

    if count:
        path.write_text(updated, encoding="utf-8")
        print(f"updated {rel} ({count})")
