"""Sync static site files to public/ for Cloudflare Pages."""
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

COPY_ITEMS = [
    "index.html",
    "favicon.ico",
    "about",
    "assets",
    "cases",
    "contact",
    "notice",
    "css",
    "js",
    "products",
]

PUBLIC.mkdir(parents=True, exist_ok=True)

for name in COPY_ITEMS:
    src = ROOT / name
    dest = PUBLIC / name
    if not src.exists():
        continue
    if src.is_dir():
        if dest.exists():
            shutil.rmtree(dest)
        shutil.copytree(src, dest)
    else:
        shutil.copy2(src, dest)

(PUBLIC / "_redirects").write_text(
    "/admin/login         /admin/index.html  200\n"
    "/admin/chemical      /admin/index.html  200\n"
    "/admin/cases         /admin/index.html  200\n"
    "/admin/environment   /admin/index.html  200\n"
    "/admin/cosmetic-food /admin/index.html  200\n"
    "/admin/notices       /admin/index.html  200\n",
    encoding="utf-8",
)
print("Synced static files to public/")
