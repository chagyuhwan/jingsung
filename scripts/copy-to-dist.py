"""Copy public/ to dist/ for deployment build."""
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
DIST = ROOT / "dist"

if not PUBLIC.exists():
    raise SystemExit("public/ not found. Run npm run sync:public first.")

if DIST.exists():
    shutil.rmtree(DIST)

shutil.copytree(PUBLIC, DIST)
print("Copied public/ to dist/")
