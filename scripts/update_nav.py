"""Update header navigation across all HTML files."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

ABOUT_SUB = """            <ul class="header__submenu" id="aboutSubmenu">
              {ceo}
              {history}
              {directions}
            </ul>"""

OLD_PRODUCTS_BLOCK = re.compile(
    r'\s*<li class="header__item header__item--dropdown" id="productsDropdown">.*?</li>\s*'
    r'<li><a href="[^"]*" class="header__link" data-i18n="nav\.cases">.*?</a></li>\s*'
    r'<li><a href="[^"]*" class="header__link" data-i18n="nav\.contact">.*?</a></li>',
    re.DOTALL,
)

def extra_nav(products_prefix: str, cases_href: str, notice_href: str) -> str:
    return f"""          <li><a href="{products_prefix}chemical.html" class="header__link" data-i18n="nav.chemical">화학 장치</a></li>
          <li><a href="{cases_href}" class="header__link" data-i18n="nav.cases">업체별시공실적</a></li>
          <li><a href="{products_prefix}environment.html" class="header__link" data-i18n="nav.environment">환경 설비</a></li>
          <li><a href="{products_prefix}cosmetic-food.html" class="header__link header__link--long" data-i18n="nav.cosmeticFood">화장품 및 식품 제조 설비</a></li>
          <li><a href="{notice_href}" class="header__link" data-i18n="nav.notice">공지사항</a></li>"""


CONFIGS = [
    ("index.html", "products/", "cases/index.html", "notice/index.html"),
    ("about/ceo.html", "../products/", "../cases/index.html", "../notice/index.html"),
    ("about/history.html", "../products/", "../cases/index.html", "../notice/index.html"),
    ("about/directions.html", "../products/", "../cases/index.html", "../notice/index.html"),
    ("products/milling.html", "", "../cases/index.html", "../notice/index.html"),
    ("products/cam.html", "", "../cases/index.html", "../notice/index.html"),
    ("products/grinding.html", "", "../cases/index.html", "../notice/index.html"),
    ("products/centerless.html", "", "../cases/index.html", "../notice/index.html"),
    ("products/special.html", "", "../cases/index.html", "../notice/index.html"),
    ("cases/index.html", "../products/", "index.html", "../notice/index.html"),
    ("contact/index.html", "../products/", "../cases/index.html", "../notice/index.html"),
    ("notice/index.html", "../products/", "../cases/index.html", "index.html"),
    ("notice/post.html", "../products/", "../cases/index.html", "../notice/index.html"),
]

for rel, products_prefix, cases, notice in CONFIGS:
    path = ROOT / rel
    text = path.read_text(encoding="utf-8")
    new_block = extra_nav(products_prefix, cases, notice)
    updated, n = OLD_PRODUCTS_BLOCK.subn("\n" + new_block + "\n", text)
    if n != 1:
        print(f"WARN: {rel} replacements={n}")
    else:
        path.write_text(updated, encoding="utf-8")
        print(f"OK: {rel}")
