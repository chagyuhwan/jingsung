"""Upload production secrets to Cloudflare Pages."""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJECT_NAME = "jinsungplant"
ACCOUNT_ID = "61327043031447aa4a8a00ae8de27e28"
ENV = {**os.environ, "CLOUDFLARE_ACCOUNT_ID": ACCOUNT_ID}
SECRETS = {
    "ADMIN_USERNAME": "admin",
    "ADMIN_PASSWORD": "admin123",
    "JWT_SECRET": "change-this-jwt-secret-in-production",
}


def main() -> None:
    print(f"Pages project: {PROJECT_NAME}")
    print("아래 기본값을 사용합니다. 운영 전 ADMIN_PASSWORD / JWT_SECRET 을 꼭 바꾸세요.\n")
    for key, value in SECRETS.items():
        print(f"- {key}")
        proc = subprocess.run(
            f'npx wrangler pages secret put {key} --project-name={PROJECT_NAME}',
            cwd=ROOT,
            input=f"{value}\n",
            text=True,
            shell=True,
            env=ENV,
        )
        if proc.returncode != 0:
            raise SystemExit(proc.returncode)
    print("\n시크릿 등록 완료")


if __name__ == "__main__":
    main()
