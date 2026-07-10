(function () {
  var AUTO_INTERVAL = 5000;
  var ANIMATION_MS = 480;
  var RULE_DRAG_MAX_WIDTH = 320;

  var HERO_SLIDES = [
    {
      id: 'jinsung',
      tabEn: 'JINSUNG',
      href: 'about/ceo.html',
      bg: 'assets/images/hero/hero.jpg',
      bgFallback: 'linear-gradient(135deg, #1a1d24 0%, #2d3748 50%, #1a202c 100%)',
      bgPosition: 'center center'
    },
    {
      id: 'chemical',
      tabEn: 'CHEMICAL',
      href: 'products/chemical.html',
      bg: 'assets/images/hero/product_hero.jpg',
      bgFallback: 'linear-gradient(135deg, #1e293b 0%, #334155 50%, #0f172a 100%)',
      bgPosition: 'center 60%'
    },
    {
      id: 'cases',
      tabEn: 'CASES',
      href: 'cases/index.html',
      bg: 'assets/images/hero/cases_hero.jpg',
      bgFallback: 'linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 50%, #0f172a 100%)',
      bgPosition: 'center center'
    },
    {
      id: 'environment',
      tabEn: 'ENVIRONMENT',
      href: 'products/environment.html',
      bg: 'assets/images/business.jpg',
      bgFallback: 'linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 50%, #0f172a 100%)',
      bgPosition: 'center center'
    },
    {
      id: 'cosmetic',
      tabEn: 'COSMETIC',
      href: 'products/cosmetic-food.html',
      bg: 'assets/images/info.jpg',
      bgFallback: 'linear-gradient(135deg, #374151 0%, #4b5563 50%, #111827 100%)',
      bgPosition: 'center center'
    },
    {
      id: 'contact',
      tabEn: 'CONTACT',
      href: 'contact/index.html',
      bg: 'assets/images/hero/contact_hero.jpg',
      bgFallback: 'linear-gradient(135deg, #1f2937 0%, #374151 50%, #030712 100%)',
      bgPosition: 'center center'
    }
  ];

  var SLIDE_COUNT = HERO_SLIDES.length;
  var ARROW_SVG =
    '<svg class="hero-dock-arrow-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
    '<path d="M7 17L17 7M17 7H9M17 7V15" stroke-linecap="round" stroke-linejoin="round" />' +
    '</svg>';

  function t(key) {
    return window.i18n ? window.i18n.t(key) : key;
  }

  function getCopy(slide) {
    var prefix = 'hero.slide.' + slide.id + '.';
    return {
      tabKo: t(prefix + 'tabKo'),
      subLabel: t(prefix + 'subLabel'),
      title: t(prefix + 'title'),
      description: t(prefix + 'desc'),
      descriptionMobile: t(prefix + 'descMobile')
    };
  }

  function getDockNearClass(distance, isActive) {
    if (isActive) return 'is-active';
    if (distance === 1) return 'is-near-1';
    if (distance === 2) return 'is-near-2';
    return 'is-near-3';
  }

  function initHero() {
    var section = document.getElementById('hero');
    if (!section) return;

    var bgStack = document.getElementById('heroBgStack');
    var dockTrack = document.getElementById('heroDockTrack');
    var content = document.getElementById('heroContent');
    var subLabelEl = document.getElementById('heroSubLabel');
    var titleWrap = section.querySelector('.hero-title-wrap');
    var ruleWrap = document.getElementById('heroRuleWrap');
    var ruleDrag = document.getElementById('heroRuleDrag');
    var viewLink = document.getElementById('heroView');
    var mobileCta = document.getElementById('heroMobileCta');
    var descDesktop = document.getElementById('heroDescDesktop');
    var descMobile = document.getElementById('heroDescMobile');

    if (!bgStack || !dockTrack || !content || !titleWrap) return;

    var active = 0;
    var isPaused = false;
    var animating = false;
    var animationTimer = null;
    var autoTimer = null;
    var dockItems = [];
    var bgLayers = [];
    var loadedBgs = {};

    function buildBgLayers() {
      bgStack.innerHTML = '';
      bgLayers = HERO_SLIDES.map(function (slide, i) {
        var layer = document.createElement('div');
        layer.className = 'hero-bg-layer' + (i === 0 ? ' is-active' : '');
        layer.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');

        var inner = document.createElement('div');
        inner.className = 'hero-bg-inner';
        inner.style.backgroundImage = slide.bgFallback;
        inner.style.backgroundPosition = slide.bgPosition || 'center center';
        layer.appendChild(inner);
        bgStack.appendChild(layer);
        return { layer: layer, inner: inner, slide: slide };
      });
    }

    function preloadBg(index) {
      var slide = HERO_SLIDES[index];
      if (!slide || loadedBgs[slide.bg]) {
        if (loadedBgs[slide.bg] && bgLayers[index]) {
          bgLayers[index].inner.style.backgroundImage =
            'url(' + slide.bg + '), ' + slide.bgFallback;
        }
        return;
      }

      var img = new Image();
      img.onload = function () {
        loadedBgs[slide.bg] = true;
        if (bgLayers[index]) {
          bgLayers[index].inner.style.backgroundImage =
            'url(' + slide.bg + '), ' + slide.bgFallback;
        }
      };
      img.src = slide.bg;
    }

    function ensureNearbyLoaded(index) {
      preloadBg(index);
      preloadBg((index + 1) % SLIDE_COUNT);
      preloadBg((index - 1 + SLIDE_COUNT) % SLIDE_COUNT);
    }

    function buildDock() {
      dockTrack.innerHTML = '';
      dockItems = HERO_SLIDES.map(function (slide, i) {
        var copy = getCopy(slide);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.className = 'hero-dock-item ' + getDockNearClass(Math.abs(i - active), i === active);
        btn.setAttribute('aria-selected', i === active ? 'true' : 'false');
        btn.setAttribute('aria-label', copy.tabKo);
        btn.innerHTML =
          '<span class="hero-dock-surface">' +
          '<span class="hero-dock-en">' + slide.tabEn + '</span>' +
          '<span class="hero-dock-active">' +
          '<span class="hero-dock-ko">' + copy.tabKo + '</span>' +
          '<span class="hero-dock-arrow">' + ARROW_SVG + '</span>' +
          '</span>' +
          '</span>';

        btn.addEventListener('click', function () {
          goTo(i);
        });

        dockTrack.appendChild(btn);
        return btn;
      });
    }

    function updateDockClasses() {
      dockItems.forEach(function (btn, i) {
        var isActive = i === active;
        var distance = Math.abs(i - active);
        btn.className = 'hero-dock-item ' + getDockNearClass(distance, isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
    }

    function updateRuleDrag() {
      var item = dockItems[active];
      if (!dockTrack || !item || !ruleWrap || !ruleDrag) return;

      var ruleWidth = ruleWrap.offsetWidth;
      var trackRect = dockTrack.getBoundingClientRect();
      var itemRect = item.getBoundingClientRect();
      var ratio = Math.min(
        Math.max((itemRect.left + itemRect.width / 2 - trackRect.left) / trackRect.width, 0),
        1
      );

      var dragWidth = Math.min(RULE_DRAG_MAX_WIDTH, Math.max(120, ruleWidth * 0.62));
      var centerX = ratio * ruleWidth;
      var dragX = Math.min(Math.max(centerX - dragWidth / 2, 0), ruleWidth - dragWidth);

      ruleDrag.style.width = dragWidth + 'px';
      ruleDrag.style.transform = 'translate3d(' + dragX + 'px, -50%, 0)';

      if (window.innerWidth <= 767) {
        dockTrack.scrollTo({ left: item.offsetLeft, behavior: 'smooth' });
      }
    }

    function remountTitle(text) {
      var oldTitle = document.getElementById('heroTitle');
      var title = document.createElement('h1');
      title.id = 'heroTitle';
      title.className = 'hero-title hero-title-enter';
      title.textContent = text;
      if (oldTitle) {
        titleWrap.replaceChild(title, oldTitle);
      } else {
        titleWrap.appendChild(title);
      }
    }

    function applySlideContent(animateTitle) {
      var slide = HERO_SLIDES[active];
      var copy = getCopy(slide);

      subLabelEl.textContent = copy.subLabel;
      if (animateTitle) {
        remountTitle(copy.title);
      } else {
        var titleEl = document.getElementById('heroTitle');
        if (titleEl) titleEl.textContent = copy.title;
      }

      descDesktop.textContent = copy.description;
      descMobile.textContent = copy.descriptionMobile;
      viewLink.href = slide.href;
      mobileCta.href = slide.href;

      dockItems.forEach(function (btn, i) {
        var c = getCopy(HERO_SLIDES[i]);
        var ko = btn.querySelector('.hero-dock-ko');
        if (ko) ko.textContent = c.tabKo;
        btn.setAttribute('aria-label', c.tabKo);
      });
    }

    function setActiveBg() {
      bgLayers.forEach(function (entry, i) {
        var isActive = i === active;
        entry.layer.classList.toggle('is-active', isActive);
        entry.layer.setAttribute('aria-hidden', isActive ? 'false' : 'true');
        if (isActive) {
          // restart Ken Burns
          var inner = entry.inner;
          inner.style.animation = 'none';
          void inner.offsetWidth;
          inner.style.animation = '';
        }
      });
    }

    function goTo(index) {
      if (animating || index === active) return;

      animating = true;
      active = index;
      ensureNearbyLoaded(active);
      setActiveBg();
      updateDockClasses();
      applySlideContent(true);
      updateRuleDrag();
      window.setTimeout(updateRuleDrag, ANIMATION_MS);

      if (animationTimer !== null) window.clearTimeout(animationTimer);
      animationTimer = window.setTimeout(function () {
        animating = false;
        animationTimer = null;
      }, ANIMATION_MS);

      restartAutoplay();
    }

    function goNext() {
      goTo((active + 1) % SLIDE_COUNT);
    }

    function restartAutoplay() {
      if (autoTimer !== null) window.clearInterval(autoTimer);
      if (isPaused) return;
      autoTimer = window.setInterval(goNext, AUTO_INTERVAL);
    }

    content.addEventListener('mouseenter', function () {
      isPaused = true;
      restartAutoplay();
    });
    content.addEventListener('mouseleave', function () {
      isPaused = false;
      restartAutoplay();
    });

    window.addEventListener('resize', updateRuleDrag);
    dockTrack.addEventListener('scroll', updateRuleDrag, { passive: true });

    if (typeof ResizeObserver !== 'undefined') {
      var observer = new ResizeObserver(updateRuleDrag);
      observer.observe(dockTrack);
      if (ruleWrap) observer.observe(ruleWrap);
    }

    document.addEventListener('languagechange', function () {
      applySlideContent(false);
      updateRuleDrag();
    });

    buildBgLayers();
    buildDock();
    ensureNearbyLoaded(0);
    applySlideContent(true);
    setActiveBg();
    updateRuleDrag();
    window.setTimeout(updateRuleDrag, ANIMATION_MS);
    restartAutoplay();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHero);
  } else {
    initHero();
  }
})();
