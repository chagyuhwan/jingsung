(function () {
  var ABOUT_PAGES = [
    { id: 'ceo', href: 'ceo.html', key: 'nav.about.ceo' },
    { id: 'history', href: 'history.html', key: 'nav.about.history' },
    { id: 'directions', href: 'directions.html', key: 'nav.about.directions' }
  ];

  function t(key) {
    return window.i18n ? window.i18n.t(key) : key;
  }

  function renderAboutSidebar(currentPage) {
    var sidebar = document.getElementById('aboutSidebar');
    if (!sidebar) return;

    var html = ABOUT_PAGES.map(function (page) {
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

  function markAboutNavCurrent(currentPage) {
    document.querySelectorAll('.header__sublink[href="' + currentPage + '.html"]').forEach(function (link) {
      link.classList.add('active');
    });
    var aboutBtn = document.getElementById('aboutDropdownBtn');
    if (aboutBtn) aboutBtn.classList.add('active');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var currentPage = document.body.getAttribute('data-page');
    if (!currentPage || !document.getElementById('aboutSidebar')) return;
    renderAboutSidebar(currentPage);
    markAboutNavCurrent(currentPage);

    document.addEventListener('languagechange', function () {
      renderAboutSidebar(currentPage);
    });
  });
})();
