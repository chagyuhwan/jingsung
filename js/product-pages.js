(function () {
  var PRODUCT_PAGES = [
    { id: 'milling', href: 'milling.html', key: 'nav.products.milling' },
    { id: 'cam', href: 'cam.html', key: 'nav.products.cam' },
    { id: 'grinding', href: 'grinding.html', key: 'nav.products.grinding' },
    { id: 'centerless', href: 'centerless.html', key: 'nav.products.centerless' },
    { id: 'special', href: 'special.html', key: 'nav.products.special' }
  ];

  function t(key) {
    return window.i18n ? window.i18n.t(key) : key;
  }

  function renderProductSidebar(currentPage) {
    var sidebar = document.getElementById('productSidebar');
    if (!sidebar) return;

    var html = PRODUCT_PAGES.map(function (page) {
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
  }

  function markProductsNavCurrent(currentPage) {
    document.querySelectorAll('.header__sublink[href="' + currentPage + '.html"]').forEach(function (link) {
      link.classList.add('active');
    });
    var productsBtn = document.getElementById('productsDropdownBtn');
    if (productsBtn) productsBtn.classList.add('active');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var currentPage = document.body.getAttribute('data-page');
    if (!currentPage || !document.getElementById('productSidebar')) return;
    renderProductSidebar(currentPage);
    markProductsNavCurrent(currentPage);

    document.addEventListener('languagechange', function () {
      renderProductSidebar(currentPage);
    });
  });
})();
