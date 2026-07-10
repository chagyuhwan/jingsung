"""Build and deploy jinsungplant to Cloudflare Pages."""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJECT_NAME = "jinsungplant"
ACCOUNT_ID = "61327043031447aa4a8a00ae8de27e28"
ENV = {**os.environ, "CLOUDFLARE_ACCOUNT_ID": ACCOUNT_ID}


def run(command: str) -> None:
    print(f"$ {command}")
    result = subprocess.run(command, cwd=ROOT, shell=True, env=ENV)
    if result.returncode != 0:
        raise SystemExit(result.returncode)


def ensure_project() -> None:
    result = subprocess.run(
        "npx wrangler pages project list",
        cwd=ROOT,
        text=True,
        capture_output=True,
        shell=True,
        encoding="utf-8",
        errors="replace",
        env=ENV,
    )
    stdout = result.stdout or ""
    if PROJECT_NAME not in stdout:
        run(f"npx wrangler pages project create {PROJECT_NAME} --production-branch=main")


def main() -> None:
    run("npm run build")
    ensure_project()
    run(f"npx wrangler pages deploy dist --project-name={PROJECT_NAME} --commit-dirty=true")
    print(f"\n배포 완료: https://{PROJECT_NAME}.pages.dev")


if __name__ == "__main__":
    main()
