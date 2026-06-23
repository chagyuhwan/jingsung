(function () {
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menuToggle');
  const menuClose = document.getElementById('menuClose');
  const nav = document.getElementById('nav');
  const navLinks = document.querySelectorAll('.header__link[href], .header__sublink');
  const dropdownItems = document.querySelectorAll('.header__item--dropdown');
  const aboutDropdownBtn = document.getElementById('aboutDropdownBtn');
  const productsDropdownBtn = document.getElementById('productsDropdownBtn');
  const aboutSectionIds = ['about', 'history'];
  const productSectionIds = ['products', 'product-milling', 'product-cam', 'product-grinding', 'product-centerless', 'product-special'];

  function closeDropdown(item) {
    if (!item) return;
    item.classList.remove('is-open');
    var btn = item.querySelector('.header__link--dropdown');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function closeAllDropdowns(except) {
    dropdownItems.forEach(function (item) {
      if (item !== except) closeDropdown(item);
    });
  }

  function toggleDropdown(item) {
    var isOpen = item.classList.contains('is-open');
    closeAllDropdowns();
    if (!isOpen) {
      item.classList.add('is-open');
      var btn = item.querySelector('.header__link--dropdown');
      if (btn) btn.setAttribute('aria-expanded', 'true');
    }
  }

  function isDesktopNav() {
    return window.matchMedia('(min-width: 769px)').matches;
  }

  var dropdownCloseTimer = null;

  function openDropdown(item) {
    closeAllDropdowns(item);
    item.classList.add('is-open');
    var btn = item.querySelector('.header__link--dropdown');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileMenu() {
    nav.classList.remove('active');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', window.i18n ? window.i18n.t('menu.open') : '메뉴 열기');
    document.body.classList.remove('menu-open');
    closeAllDropdowns();
  }

  window.addEventListener('resize', function () {
    if (isDesktopNav()) {
      closeMobileMenu();
    }
  });

  // Scroll header style
  window.addEventListener('scroll', function () {
    if (window.scrollY > 50) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  });

  // Dropdown toggles
  dropdownItems.forEach(function (item) {
    var btn = item.querySelector('.header__link--dropdown');
    if (!btn) return;

    item.addEventListener('mouseenter', function () {
      if (!isDesktopNav()) return;
      clearTimeout(dropdownCloseTimer);
      openDropdown(item);
    });

    item.addEventListener('mouseleave', function () {
      if (!isDesktopNav()) return;
      dropdownCloseTimer = setTimeout(function () {
        closeDropdown(item);
      }, 150);
    });

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      toggleDropdown(item);
    });
  });

  document.addEventListener('click', function (e) {
    if (isDesktopNav()) {
      dropdownItems.forEach(function (item) {
        if (!item.contains(e.target)) closeDropdown(item);
      });
      return;
    }

    if (
      document.body.classList.contains('menu-open') &&
      !nav.contains(e.target) &&
      !menuToggle.contains(e.target) &&
      !e.target.closest('.header__tools')
    ) {
      closeMobileMenu();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeAllDropdowns();
      if (!isDesktopNav() && document.body.classList.contains('menu-open')) {
        closeMobileMenu();
      }
    }
  });

  // Mobile menu toggle
  menuToggle.addEventListener('click', function (e) {
    e.stopPropagation();
    const isOpen = nav.classList.toggle('active');
    menuToggle.classList.toggle('active');
    menuToggle.setAttribute('aria-expanded', isOpen);
    var openLabel = window.i18n ? window.i18n.t('menu.open') : '메뉴 열기';
    var closeLabel = window.i18n ? window.i18n.t('menu.close') : '메뉴 닫기';
    menuToggle.setAttribute('aria-label', isOpen ? closeLabel : openLabel);
    document.body.classList.toggle('menu-open', isOpen);
    if (!isOpen) closeAllDropdowns();
  });

  if (menuClose) {
    menuClose.addEventListener('click', function (e) {
      e.stopPropagation();
      closeMobileMenu();
    });
  }

  var langSwitchDrawer = document.getElementById('langSwitchDrawer');
  if (langSwitchDrawer) {
    langSwitchDrawer.addEventListener('click', function () {
      if (window.i18n) window.i18n.toggleLanguage();
    });
  }

  // Close menu on link click
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      closeMobileMenu();
    });
  });

  // Active nav link on scroll
  const scrollTargets = document.querySelectorAll('section[id], .product-item[id]');

  function setActiveLink() {
    const scrollY = window.scrollY + 100;
    let activeId = null;

    scrollTargets.forEach(function (target) {
      const top = target.offsetTop;
      const height = target.offsetHeight;
      const id = target.getAttribute('id');

      if (scrollY >= top && scrollY < top + height) {
        activeId = id;
      }
    });

    navLinks.forEach(function (l) { l.classList.remove('active'); });
    if (aboutDropdownBtn) aboutDropdownBtn.classList.remove('active');
    if (productsDropdownBtn) productsDropdownBtn.classList.remove('active');

    if (!activeId) return;

    const link = document.querySelector('.header__link[href="#' + activeId + '"], .header__sublink[href="#' + activeId + '"]');
    if (link) link.classList.add('active');

    if (aboutSectionIds.indexOf(activeId) !== -1 && aboutDropdownBtn) {
      aboutDropdownBtn.classList.add('active');
    }

    if (activeId === 'history') {
      var historyNavLink = document.querySelector('.header__sublink[href="about/history.html"]');
      if (historyNavLink) historyNavLink.classList.add('active');
    }

    if (productSectionIds.indexOf(activeId) !== -1 && productsDropdownBtn) {
      productsDropdownBtn.classList.add('active');
    }
  }

  window.addEventListener('scroll', setActiveLink);
  setActiveLink();

  // History carousel
  const historySlides = document.querySelectorAll('.history__slide');
  const historyPagination = document.getElementById('historyPagination');
  const historyNext = document.getElementById('historyNext');
  const historyPrev = document.getElementById('historyPrev');
  const historyYear = document.getElementById('historyYear');
  const historyEvent = document.getElementById('historyEvent');
  const historyImgLeft = document.getElementById('historyImgLeft');
  const historyImgRight = document.getElementById('historyImgRight');

  if (historySlides.length && historyPagination) {
    const paginationButtons = historyPagination.querySelectorAll('button');
    let currentIndex = 0;

    function goToSlide(index) {
      currentIndex = (index + historySlides.length) % historySlides.length;
      const slide = historySlides[currentIndex];

      historySlides.forEach(function (s) {
        s.classList.remove('is-active');
      });
      slide.classList.add('is-active');

      paginationButtons.forEach(function (btn, i) {
        btn.classList.toggle('is-active', i === currentIndex);
      });

      if (historyYear) historyYear.textContent = slide.dataset.year || '';
      if (historyEvent && slide.dataset.eventKey && window.i18n) {
        historyEvent.textContent = window.i18n.t(slide.dataset.eventKey);
      }
      if (historyImgLeft && slide.dataset.imgLeft) historyImgLeft.src = slide.dataset.imgLeft;
      if (historyImgRight && slide.dataset.imgRight) historyImgRight.src = slide.dataset.imgRight;
    }

    paginationButtons.forEach(function (btn, index) {
      btn.addEventListener('click', function () {
        goToSlide(index);
      });
    });

    if (historyPrev) {
      historyPrev.addEventListener('click', function () {
        goToSlide(currentIndex - 1);
      });
    }

    if (historyNext) {
      historyNext.addEventListener('click', function () {
        goToSlide(currentIndex + 1);
      });
    }
  }

  // Certificate marquee & lightbox
  var certMarquee = document.getElementById('certMarquee');
  var certTrack = document.getElementById('certTrack');
  var certLightbox = document.getElementById('certLightbox');
  var certLightboxImage = document.getElementById('certLightboxImage');
  var CERT_MARQUEE_SPEED = 45;

  function pauseCertMarquee() {
    if (certMarquee) certMarquee.classList.add('is-paused');
  }

  function resumeCertMarquee() {
    if (certMarquee) certMarquee.classList.remove('is-paused');
  }

  function initCertMarquee() {
    if (!certTrack || certTrack.dataset.marqueeReady === 'true') return;

    var originals = Array.from(certTrack.children);
    originals.forEach(function (item) {
      var clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.tabIndex = -1;
      certTrack.appendChild(clone);
    });

    certTrack.dataset.marqueeReady = 'true';
    requestAnimationFrame(updateCertMarqueeSpeed);

    certTrack.querySelectorAll('img').forEach(function (img) {
      if (img.complete) return;
      img.addEventListener('load', updateCertMarqueeSpeed, { once: true });
    });
  }

  function updateCertMarqueeSpeed() {
    if (!certTrack) return;
    var halfWidth = certTrack.scrollWidth / 2;
    if (!halfWidth) return;
    certTrack.style.animationDuration = (halfWidth / CERT_MARQUEE_SPEED) + 's';
    certTrack.style.animationName = 'certification-marquee';
  }

  function bindCertItemEvents() {
    if (!certTrack) return;

    certTrack.addEventListener('click', function (e) {
      var img = e.target.closest('.certification__item img');
      if (!img) return;
      e.preventDefault();
      e.stopPropagation();
      openCertImage(img);
    });
  }

  if (certTrack) {
    initCertMarquee();
    bindCertItemEvents();
    window.addEventListener('resize', updateCertMarqueeSpeed);
    window.addEventListener('orientationchange', function () {
      setTimeout(updateCertMarqueeSpeed, 200);
    });
    window.addEventListener('load', updateCertMarqueeSpeed);
  }

  function closeCertLightbox() {
    if (!certLightbox) return;
    certLightbox.classList.remove('is-open');
    certLightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('cert-lightbox-open');
    if (certLightboxImage) {
      certLightboxImage.src = '';
      certLightboxImage.alt = '';
    }
    resumeCertMarquee();
  }

  function openCertLightboxFromImage(img) {
    if (!img) return;
    var src = img.currentSrc || img.src || img.getAttribute('src') || '';
    var alt = img.alt || '';
    if (!src || !certLightbox || !certLightboxImage) return;

    pauseCertMarquee();
    certLightboxImage.src = src;
    certLightboxImage.alt = alt;
    certLightbox.classList.add('is-open');
    certLightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cert-lightbox-open');
    var closeBtn = certLightbox.querySelector('.cert-lightbox__close');
    if (closeBtn) closeBtn.focus();
  }

  window.openCertImage = function (img) {
    if (!img) return;
    var src = img.currentSrc || img.src || img.getAttribute('src') || '';
    if (!src) return;

    if (certLightbox && certLightboxImage) {
      openCertLightboxFromImage(img);
      return;
    }

    window.open(src, '_blank', 'noopener,noreferrer');
  };

  window.openCertPreview = function (item) {
    if (!item) return;
    var img = item.querySelector('img');
    if (img) openCertImage(img);
  };

  window.closeCertPreview = function () {
    closeCertLightbox();
  };

  if (certLightbox) {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && certLightbox.classList.contains('is-open')) {
        closeCertLightbox();
      }
    });
  }
})();
