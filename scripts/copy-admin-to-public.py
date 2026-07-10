"""Copy built admin app from dist/admin to public/admin."""
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "dist" / "admin"
DEST = ROOT / "public" / "admin"
SPA_ROUTES = ("login", "chemical", "cases", "environment", "cosmetic-food", "notices")

if not SRC.exists():
    raise SystemExit("dist/admin not found. Run vite build first.")

if DEST.exists():
    shutil.rmtree(DEST)

shutil.copytree(SRC, DEST)

for route in SPA_ROUTES:
    route_dir = DEST / route
    route_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(DEST / "index.html", route_dir / "index.html")

print("Copied dist/admin to public/admin")
