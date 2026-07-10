(function () {
  var CATEGORY_PAGES = [
    { id: 'chemical', href: 'chemical.html', key: 'nav.chemical' },
    { id: 'environment', href: 'environment.html', key: 'nav.environment' },
    { id: 'cosmetic-food', href: 'cosmetic-food.html', key: 'nav.cosmeticFood' }
  ];

  var PAGE_ITEMS = {
    chemical: [
      { id: 'dissolver', key: 'chemical.dissolver' },
      { id: 'kneader', key: 'chemical.kneader' },
      { id: 'homomixer', key: 'chemical.homomixer' },
      { id: 'reactor', key: 'chemical.reactor' },
      { id: 'deaerator', key: 'chemical.deaerator' },
      { id: 'dryer', key: 'chemical.dryer' },
      { id: 'packer', key: 'chemical.packer' },
      { id: 'smc', key: 'chemical.smc' },
      { id: 'drum-lift', key: 'chemical.drumLift' },
      { id: 'heat-exchanger', key: 'chemical.heatExchanger' },
      { id: 'piping', key: 'chemical.piping' },
      { id: 'agitator', key: 'chemical.agitator' },
      { id: 'pressure-vessel', key: 'chemical.pressureVessel' },
      { id: 'storage', key: 'chemical.storage' },
      { id: 'steel-structure', key: 'chemical.steelStructure' }
    ],
    environment: [
      { id: 'odor-filter', key: 'environment.odorFilter' },
      { id: 'bag-filter', key: 'environment.bagFilter' },
      { id: 'rto', key: 'environment.rto' }
    ],
    'cosmetic-food': [
      { id: 'mixer', key: 'cosmeticFood.mixer' },
      { id: 'emulsifier', key: 'cosmeticFood.emulsifier' },
      { id: 'homogenizer', key: 'cosmeticFood.homogenizer' },
      { id: 'filling-line', key: 'cosmeticFood.fillingLine' }
    ]
  };

  function t(key) {
    return window.i18n ? window.i18n.t(key) : key;
  }

  function renderSidebarLinks(items) {
    return items.map(function (item) {
      var href = item.external ? item.href : '#' + item.id;
      var isCurrent = !item.external && window.location.hash === '#' + item.id;
      return '<a href="' + href + '" class="about-sidebar__link' +
        (isCurrent ? ' is-current' : '') + '" data-i18n="' + item.key + '">' +
        t(item.key) + '</a>';
    }).join('');
  }

  function bindSidebarScroll() {
    var sidebar = document.getElementById('productSidebar');
    if (!sidebar) return;

    sidebar.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        sidebar.querySelectorAll('.about-sidebar__link').forEach(function (l) {
          l.classList.remove('is-current');
        });
        link.classList.add('is-current');
        history.replaceState(null, '', link.getAttribute('href'));
      });
    });
  }

  function renderProductSidebar(currentPage) {
    var sidebar = document.getElementById('productSidebar');
    if (!sidebar) return;

    var items = PAGE_ITEMS[currentPage];
    var html = items
      ? renderSidebarLinks(items)
      : CATEGORY_PAGES.map(function (page) {
          var isCurrent = page.id === currentPage;
          return '<a href="' + page.href + '" class="about-sidebar__link' +
            (isCurrent ? ' is-current' : '') + '" data-i18n="' + page.key + '">' +
            t(page.key) + '</a>';
        }).join('');

    sidebar.innerHTML = html;

    if (window.i18n) {
      sidebar.querySelectorAll('[data-i18n]').forEach(function (el) {
        el.textContent = t(el.getAttribute('data-i18n'));
      });
    }

    if (items) bindSidebarScroll();
  }

  function markProductsNavCurrent(currentPage) {
    var page = CATEGORY_PAGES.find(function (p) { return p.id === currentPage; });
    if (!page) return;
    document.querySelectorAll('.header__link[href$="' + page.href + '"]').forEach(function (link) {
      link.classList.add('active');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var currentPage = document.body.getAttribute('data-page');
    if (!currentPage || !document.getElementById('productSidebar')) return;
    markProductsNavCurrent(currentPage);
    if (document.getElementById('equipmentBoard')) return;
    renderProductSidebar(currentPage);

    document.addEventListener('languagechange', function () {
      if (document.getElementById('equipmentBoard')) return;
      renderProductSidebar(currentPage);
    });
  });

  window.productPages = {
    renderProductSidebar: renderProductSidebar,
    bindSidebarScroll: bindSidebarScroll,
    PAGE_ITEMS: PAGE_ITEMS
  };
})();
