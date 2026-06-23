#!/usr/bin/env python3
"""Static file server + Naver blog notice API."""

from __future__ import annotations

import json
import re
import urllib.error
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler
from pathlib import Path
import socketserver

ROOT = Path(__file__).resolve().parent
CONFIG_PATH = ROOT / "config" / "blog.json"
PORT = 8080


def load_config() -> dict:
    with CONFIG_PATH.open(encoding="utf-8") as file:
        return json.load(file)


def format_date(raw_date: str) -> str:
    parts = re.findall(r"\d+", raw_date)
    if len(parts) >= 3:
        year, month, day = parts[0], parts[1].zfill(2), parts[2].zfill(2)
        return f"{year}-{month}-{day}"
    return raw_date.strip()


def fetch_naver_blog_posts() -> list[dict]:
    config = load_config()
    blog_id = config.get("blogId", "").strip()
    max_posts = int(config.get("maxPosts", 5))

    if not blog_id:
        raise ValueError("blogId가 config/blog.json에 설정되어 있지 않습니다.")

    url = (
        "https://blog.naver.com/PostTitleListAsync.naver"
        f"?blogId={blog_id}&currentPage=1&categoryNo=0&countPerPage={max_posts}"
    )
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0",
            "Referer": f"https://blog.naver.com/{blog_id}",
        },
    )

    with urllib.request.urlopen(request, timeout=15) as response:
        raw = response.read().decode("utf-8")

    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        match = re.search(r'"postList"\s*:\s*(\[.*?\])\s*,\s*"countPerPage"', raw, re.S)
        if not match:
            raise ValueError("네이버 블로그 응답을 파싱할 수 없습니다.")
        data = {"postList": json.loads(match.group(1))}

    posts = []
    for item in data.get("postList", [])[:max_posts]:
        log_no = item.get("logNo", "")
        title = urllib.parse.unquote(item.get("title", "")).replace("+", " ")
        posts.append(
            {
                "title": title,
                "date": format_date(item.get("addDate", "")),
                "url": f"https://blog.naver.com/{blog_id}/{log_no}",
            }
        )

    return posts


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self) -> None:
        if self.path == "/api/notices":
            self.send_notices()
            return
        super().do_GET()

    def send_notices(self) -> None:
        config = load_config()
        try:
            posts = fetch_naver_blog_posts()
            payload = {
                "blogUrl": config.get("blogUrl", f"https://blog.naver.com/{config.get('blogId', '')}"),
                "posts": posts,
            }
            body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(200)
        except (urllib.error.URLError, urllib.error.HTTPError, ValueError, TimeoutError) as error:
            payload = {
                "blogUrl": config.get("blogUrl", ""),
                "posts": [],
                "error": str(error),
            }
            body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(502)

        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format: str, *args) -> None:
        if args and str(args[0]).startswith("GET /api/notices"):
            return
        super().log_message(format, *args)


def main() -> None:
    with socketserver.ThreadingTCPServer(("", PORT), Handler) as httpd:
        print(f"Serving at http://localhost:{PORT}")
        print(f"Notice API: http://localhost:{PORT}/api/notices")
        httpd.serve_forever()


if __name__ == "__main__":
    main()
