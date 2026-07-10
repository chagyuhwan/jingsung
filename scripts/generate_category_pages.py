"""Generate product category pages."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "products"

NAV = """        <ul class="header__menu">
          <li class="header__item header__item--dropdown" id="aboutDropdown">
            <button type="button" class="header__link header__link--dropdown" id="aboutDropdownBtn" aria-expanded="false" aria-haspopup="true" data-i18n="nav.about">회사소개
              <svg class="header__caret" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <ul class="header__submenu" id="aboutSubmenu">
              <li><a href="../about/ceo.html" class="header__sublink" data-i18n="nav.about.ceo">CEO 인사말</a></li>
              <li><a href="../about/history.html" class="header__sublink" data-i18n="nav.about.history">연혁</a></li>
              <li><a href="../about/directions.html" class="header__sublink" data-i18n="nav.about.directions">오시는길</a></li>
            </ul>
          </li>
          <li><a href="chemical.html" class="header__link" data-i18n="nav.chemical">화학 장치</a></li>
          <li><a href="../cases/index.html" class="header__link" data-i18n="nav.cases">업체별시공실적</a></li>
          <li><a href="environment.html" class="header__link" data-i18n="nav.environment">환경 설비</a></li>
          <li><a href="cosmetic-food.html" class="header__link header__link--long" data-i18n="nav.cosmeticFood">화장품 및 식품 제조 설비</a></li>
          <li><a href="../notice/index.html" class="header__link" data-i18n="nav.notice">공지사항</a></li>
        </ul>"""

PAGES = [
    {
        "file": "chemical.html",
        "id": "chemical",
        "title_key": "subpage.chemical.title",
        "title": "화학 장치",
        "desc_key": "subpage.chemical.desc",
        "desc": "TANK, VESSEL, KETTLE, 반응기, 교반기, 믹서기, 건조기 등 산업용 화학 장치를 설계·제작합니다.",
    },
    {
        "file": "environment.html",
        "id": "environment",
        "title_key": "subpage.environmentEquip.title",
        "title": "환경 설비",
        "desc_key": "subpage.environmentEquip.desc",
        "desc": "대기·수질 방지 시설, 악취 처리 장치 등 환경 관련 설비를 설계·제작·시공합니다.",
    },
    {
        "file": "cosmetic-food.html",
        "id": "cosmetic-food",
        "title_key": "subpage.cosmeticFood.title",
        "title": "화장품 및 식품 제조 설비",
        "desc_key": "subpage.cosmeticFood.desc",
        "desc": "화장품·식품 공장에 필요한 제조 설비 및 PLANT를 맞춤 설계·제작합니다.",
    },
]

TEMPLATE = """<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="description" content="(주)진성플랜트 - {title}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:site_name" content="(주)진성플랜트">
  <meta property="og:title" content="(주)진성플랜트 - {title}">
  <meta property="og:description" content="(주)진성플랜트 - {title}">
  <meta property="og:image" content="/assets/images/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="(주)진성플랜트 - {title}">
  <meta name="twitter:description" content="(주)진성플랜트 - {title}">
  <meta name="twitter:image" content="/assets/images/og-image.png">
  <title>(주)진성플랜트 - {title}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/images/favicon-32.png">
  <link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png">
  <link rel="stylesheet" href="../css/style.css">
</head>
<body data-page="{id}">
  <header class="header" id="header">
    <div class="container header__inner">
      <a href="../index.html" class="header__logo">
        <img src="../assets/images/logo.png" alt="(주)진성플랜트 로고">
      </a>
      <nav class="header__nav" id="nav">
        <div class="header__drawer-head">
          <img src="../assets/images/logo.png" alt="(주)진성플랜트" class="header__drawer-logo">
          <button type="button" class="header__drawer-close" id="menuClose" aria-label="메뉴 닫기" data-i18n-attr="aria-label:menu.close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
{NAV}
        <div class="header__drawer-foot">
          <button type="button" class="lang-switch lang-switch--drawer" id="langSwitchDrawer" aria-label="영어로 보기">EN</button>
        </div>
      </nav>
      <div class="header__tools">
        <button type="button" class="lang-switch" id="langSwitch" aria-label="영어로 보기">EN</button>
        <button class="header__toggle" id="menuToggle" aria-label="메뉴 열기" aria-expanded="false" data-i18n-attr="aria-label:menu.open"><span></span><span></span><span></span></button>
      </div>
    </div>
  </header>
  <main>
    <section class="about-hero product-hero">
      <div class="about-hero__overlay" aria-hidden="true"></div>
      <div class="container about-hero__inner">
        <nav class="breadcrumb breadcrumb--hero" aria-label="breadcrumb">
          <a href="../index.html" class="breadcrumb__home" aria-label="홈" data-i18n-attr="aria-label:breadcrumb.home">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10.5L12 4l8 6.5V20a1 1 0 01-1 1h-5v-6H10v6H5a1 1 0 01-1-1v-9.5z"/></svg>
          </a>
          <span class="breadcrumb__sep" aria-hidden="true">&gt;</span>
          <span class="breadcrumb__item breadcrumb__item--current" data-i18n="{title_key}">{title}</span>
        </nav>
        <p class="about-hero__label" data-i18n="{title_key}">{title}</p>
        <h1 class="about-hero__title" data-i18n="{title_key}">{title}</h1>
      </div>
    </section>
    <div class="about-layout container">
      <aside class="about-sidebar" id="productSidebar" aria-label="제품 카테고리"></aside>
      <div class="about-content">
        <p class="cases-page__desc" data-i18n="{desc_key}">{desc}</p>
      </div>
    </div>
  </main>
  <footer class="footer">
    <div class="container footer__top">
      <div class="footer__brand">
        <img src="../assets/images/logo.png" alt="(주)진성플랜트" class="footer__logo">
        <p class="footer__name">(주)진성플랜트</p>
      </div>
      <dl class="footer__info">
        <div class="footer__info-row"><dt data-i18n="footer.company">상호명</dt><dd>(주)진성플랜트</dd></div>
        <div class="footer__info-row"><dt data-i18n="footer.ceo">대표</dt><dd>이상무</dd></div>
        <div class="footer__info-row"><dt data-i18n="footer.bizno">사업자등록번호</dt><dd>134-81-96661</dd></div>
        <div class="footer__info-row"><dt data-i18n="footer.tel">전화</dt><dd><a href="tel:0314330009">031-433-0009</a></dd></div>
        <div class="footer__info-row"><dt data-i18n="footer.mobile">휴대전화</dt><dd><a href="tel:01086240798">010-8624-0798</a></dd></div>
        <div class="footer__info-row"><dt data-i18n="footer.email">이메일</dt><dd><a href="mailto:ke0009@hanmail.net">ke0009@hanmail.net</a></dd></div>
        <div class="footer__info-row"><dt data-i18n="footer.address">주소</dt><dd>경기도 시흥시 경기과기대로 134,3라328(정왕동)</dd></div>
      </dl>
      <nav class="footer__nav" aria-label="푸터 메뉴" data-i18n-attr="aria-label:footer.nav.label">
        <a href="../about/ceo.html" data-i18n="footer.nav.about">회사소개</a>
        <a href="../index.html#products" data-i18n="footer.nav.products">제품소개</a>
        <a href="../about/history.html" data-i18n="footer.nav.history">연혁</a>
        <a href="../index.html#notice" data-i18n="footer.nav.notice">공지사항</a>
        <a href="../index.html#business" data-i18n="footer.nav.business">사업분야</a>
        <a href="../index.html#customer" data-i18n="footer.nav.customer">고객사</a>
      </nav>
    </div>
    <div class="container footer__bottom">
      <p class="footer__copy">Copyright © (주)진성플랜트. All Rights Reserved.</p>
    </div>
  </footer>
  <script src="../js/console-brand.js"></script>
  <script src="../js/i18n.js"></script>
  <script src="../js/main.js"></script>
  <script src="../js/product-pages.js"></script>
</body>
</html>
"""

for page in PAGES:
    html = TEMPLATE.format(NAV=NAV, **page)
    (ROOT / page["file"]).write_text(html, encoding="utf-8")
    print("Wrote", page["file"])
