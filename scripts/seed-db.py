"""Clear equipment items from local D1 (no dummy seed data)."""
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STATE = ROOT / ".wrangler" / "state" / "v3" / "d1"

db_files = list(STATE.glob("**/*.sqlite"))
if not db_files:
    raise SystemExit("Local D1 database not found. Run npm run db:migrate first.")

for db_path in db_files:
    conn = sqlite3.connect(db_path)
    try:
        cur = conn.execute("DELETE FROM equipment_items")
        conn.commit()
        print(f"Cleared {cur.rowcount} equipment items from {db_path}")
    except sqlite3.OperationalError as e:
        print(f"Skipped {db_path}: {e}")
    finally:
        conn.close()
