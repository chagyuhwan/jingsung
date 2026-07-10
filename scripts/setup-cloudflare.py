"""Create Cloudflare D1 / R2 / KV resources for jinsungplant."""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REQUIRED_ACCOUNT_HINT = "rla_tjd_tn"
ENV = {**os.environ, "CLOUDFLARE_ACCOUNT_ID": "61327043031447aa4a8a00ae8de27e28"}

DB_NAME = "jinsungplant-db"
R2_NAME = "jinsungplant-images"
KV_NAME = "jinsungplant-kv"


def safe_print(text: str, *, err: bool = False) -> None:
    stream = sys.stderr if err else sys.stdout
    try:
        print(text, file=stream)
    except UnicodeEncodeError:
        print(text.encode("ascii", "replace").decode("ascii"), file=stream)


def run(command: str, *, check: bool = True) -> subprocess.CompletedProcess[str]:
    safe_print(f"$ {command}")
    result = subprocess.run(
        command,
        cwd=ROOT,
        text=True,
        capture_output=True,
        shell=True,
        encoding="utf-8",
        errors="replace",
        env=ENV,
    )
    stdout = result.stdout or ""
    stderr = result.stderr or ""
    if stdout.strip():
        safe_print(stdout.strip())
    if stderr.strip():
        safe_print(stderr.strip(), err=True)
    if check and result.returncode != 0:
        combined = (stdout + stderr).lower()
        if "already exists" in combined or "already been registered" in combined:
            return result
        raise SystemExit(result.returncode)
    return result


def whoami_text() -> str:
    return run("npx wrangler whoami", check=False).stdout or ""


def ensure_account() -> None:
    text = whoami_text()
    if REQUIRED_ACCOUNT_HINT.lower() not in text.lower():
        safe_print(
            f"\n[경고] 현재 Cloudflare 계정이 '{REQUIRED_ACCOUNT_HINT}' 가 아닐 수 있습니다.\n"
            f"먼저 `npx wrangler login` 으로 {REQUIRED_ACCOUNT_HINT} 계정으로 로그인하세요.\n",
            err=True,
        )
        if not sys.stdin.isatty():
            safe_print("비대화형 환경에서는 계정 확인을 건너뜁니다.")
            return
        answer = input("그래도 계속 진행할까요? (y/N): ").strip().lower()
        if answer not in {"y", "yes"}:
            raise SystemExit("중단되었습니다.")


def create_resources() -> None:
    run(f"npx wrangler d1 create {DB_NAME} --binding=DB --update-config", check=False)
    run(f"npx wrangler r2 bucket create {R2_NAME}", check=False)
    run(
        f"npx wrangler kv namespace create {KV_NAME} --binding=KV --update-config",
        check=False,
    )
    run(
        f"npx wrangler kv namespace create {KV_NAME}-preview --preview --update-config",
        check=False,
    )


def migrate_remote_schema() -> None:
    run(f"npx wrangler d1 execute {DB_NAME} --remote --file=./schema.sql", check=False)


def main() -> None:
    ensure_account()
    create_resources()
    migrate_remote_schema()
    safe_print("\nCloudflare 리소스 생성 완료")
    safe_print(f"- Pages project name: jinsungplant")
    safe_print(f"- D1: {DB_NAME}")
    safe_print(f"- R2: {R2_NAME}")
    safe_print(f"- KV: {KV_NAME}")
    safe_print("\n다음 단계:")
    safe_print("1) npm run deploy:secrets")
    safe_print("2) npm run deploy")


if __name__ == "__main__":
    main()
