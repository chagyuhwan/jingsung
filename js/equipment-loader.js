(function () {
  var state = {
    items: [],
    category: '',
    query: '',
    activeSlug: '',
    mode: 'sidebar',
  };

  function t(key, fallback) {
    return window.i18n ? window.i18n.t(key) : fallback;
  }

  function getName(item) {
    if (window.i18n && window.i18n.getLang && window.i18n.getLang() === 'en' && item.name_en) {
      return item.name_en;
    }
    if (item.name_ko) return item.name_ko;
    if (item.key) return t(item.key, item.id);
    return item.slug || item.id || '';
  }

  function getSlug(item) {
    return item.slug || item.id || '';
  }

  function getFallbackItems(category) {
    var pageItems = window.productPages && window.productPages.PAGE_ITEMS
      ? window.productPages.PAGE_ITEMS[category]
      : [];
    return pageItems.map(function (item, index) {
      return {
        slug: item.id,
        name_ko: t(item.key, item.id),
        name_en: '',
        key: item.key,
        sort_order: index + 1,
        image_url: '',
        is_external_link: !!item.external,
        link_url: item.href || '',
        category: category,
      };
    });
  }

  function mergeCatalogWithDb(category, dbItems) {
    var catalog = getFallbackItems(category);
    if (!catalog.length) {
      return dbItems.slice().sort(function (a, b) {
        return (a.sort_order || 0) - (b.sort_order || 0) || (a.id || 0) - (b.id || 0);
      });
    }

    var dbBySlug = {};
    dbItems.forEach(function (item) {
      dbBySlug[getSlug(item)] = item;
    });

    var merged = catalog.map(function (catItem, index) {
      var slug = getSlug(catItem);
      var dbItem = dbBySlug[slug];
      if (!dbItem) return catItem;

      return {
        slug: slug,
        name_ko: dbItem.name_ko || catItem.name_ko,
        name_en: dbItem.name_en || catItem.name_en || '',
        image_url: dbItem.image_url || '',
        sort_order: dbItem.sort_order || catItem.sort_order || index + 1,
        key: catItem.key,
        is_external_link: false,
        link_url: '',
        category: category,
      };
    });

    dbItems.forEach(function (item) {
      var slug = getSlug(item);
      if (!merged.some(function (entry) { return getSlug(entry) === slug; })) {
        merged.push(item);
      }
    });

    return merged;
  }

  function getGridItems(items) {
    return items.filter(function (item) { return !item.is_external_link; });
  }

  function getRegisteredCount(items) {
    return getGridItems(items).filter(function (item) { return !!item.image_url; }).length;
  }

  function getSelectedItem(items) {
    var gridItems = getGridItems(items);
    if (!state.activeSlug) return gridItems[0] || null;
    return gridItems.find(function (item) { return getSlug(item) === state.activeSlug; }) || gridItems[0] || null;
  }

  function getVisibleItems(items) {
    var gridItems = getGridItems(items);
    var query = state.query.trim().toLowerCase();

    if (state.mode === 'grid') {
      var filtered = gridItems;
      if (query) {
        filtered = gridItems.filter(function (item) {
          return getName(item).toLowerCase().indexOf(query) !== -1;
        });
      }
      return filtered.filter(function (item) { return !!item.image_url; });
    }

    var selected = getSelectedItem(items);
    if (!selected) return [];
    if (query && getName(selected).toLowerCase().indexOf(query) === -1) {
      return [];
    }
    if (!selected.image_url) return [];
    return [selected];
  }

  function getInitialSlug(items) {
    var hash = window.location.hash.replace(/^#/, '');
    var gridItems = getGridItems(items);
    if (hash && gridItems.some(function (item) { return getSlug(item) === hash; })) {
      return hash;
    }
    var firstWithImage = gridItems.find(function (item) { return !!item.image_url; });
    return firstWithImage ? getSlug(firstWithImage) : (gridItems.length ? getSlug(gridItems[0]) : '');
  }

  function renderMedia(item) {
    var name = getName(item);
    if (item.image_url) {
      return '<img class="equipment-card__image" src="' + item.image_url + '" alt="' +
        name.replace(/"/g, '&quot;') + '">';
    }
    return '<div class="equipment-card__placeholder" aria-hidden="true"></div>';
  }

  function renderCard(item) {
    var slug = getSlug(item);
    var name = getName(item);
    return '<article class="equipment-card" id="' + slug + '">' +
      '<div class="equipment-card__media">' + renderMedia(item) + '</div>' +
      '<h2 class="equipment-card__title">' + name + '</h2>' +
      '</article>';
  }

  function updateCount(items, visible) {
    var el = document.getElementById('equipmentCount');
    if (!el) return;

    if (state.mode === 'sidebar') {
      el.textContent = getRegisteredCount(items).toLocaleString() + '개';
      return;
    }

    el.textContent = visible.length.toLocaleString() + '개';
  }

  function renderGrid(items) {
    var grid = document.getElementById('equipmentGrid');
    if (!grid) return;

    var visible = getVisibleItems(items);
    if (visible.length === 0) {
      grid.innerHTML = '<p class="equipment-empty">등록된 이미지가 없습니다.</p>';
      updateCount(items, visible);
      return;
    }

    grid.innerHTML = visible.map(renderCard).join('');
    updateCount(items, visible);
  }

  function setActiveSidebar(slug) {
    var sidebar = document.getElementById('productSidebar');
    if (!sidebar) return;

    sidebar.querySelectorAll('.about-sidebar__link').forEach(function (link) {
      var href = link.getAttribute('href') || '';
      link.classList.toggle('is-current', href === '#' + slug);
    });
  }

  function selectEquipment(slug, items, keepSearch) {
    var item = items.find(function (entry) { return getSlug(entry) === slug; });
    if (!item || item.is_external_link) return;

    state.activeSlug = slug;
    if (!keepSearch) {
      state.query = '';
      var searchInput = document.getElementById('equipmentSearch');
      if (searchInput) searchInput.value = '';
    }

    renderGrid(items);
    setActiveSidebar(slug);
    history.replaceState(null, '', '#' + slug);
  }

  function bindSidebar(items) {
    var sidebar = document.getElementById('productSidebar');
    if (!sidebar) return;

    sidebar.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var slug = (link.getAttribute('href') || '').replace(/^#/, '');
        selectEquipment(slug, items, false);
      });
    });
  }

  function renderSidebar(items) {
    var sidebar = document.getElementById('productSidebar');
    if (!sidebar) return;

    sidebar.innerHTML = items.map(function (item) {
      if (item.is_external_link && item.link_url) {
        return '<a href="' + item.link_url + '" class="about-sidebar__link">' + getName(item) + '</a>';
      }
      var slug = getSlug(item);
      var isCurrent = slug === state.activeSlug;
      return '<a href="#' + slug + '" class="about-sidebar__link' +
        (isCurrent ? ' is-current' : '') + '"' +
        (item.key ? ' data-i18n="' + item.key + '"' : '') + '>' +
        getName(item) + '</a>';
    }).join('');

    if (window.i18n) {
      sidebar.querySelectorAll('[data-i18n]').forEach(function (el) {
        el.textContent = t(el.getAttribute('data-i18n'), el.textContent);
      });
    }

    bindSidebar(items);
  }

  function bindSearch(items) {
    var searchInput = document.getElementById('equipmentSearch');
    if (!searchInput) return;

    searchInput.addEventListener('input', function () {
      state.query = searchInput.value;
      renderGrid(items);
    });
  }

  function mount(items, category) {
    state.items = items;
    state.category = category;
    state.query = '';
    state.activeSlug = getInitialSlug(items);

    if (state.mode === 'sidebar') {
      renderSidebar(items);
      setActiveSidebar(state.activeSlug);
    }

    renderGrid(items);
    bindSearch(items);
  }

  function loadEquipment() {
    var board = document.getElementById('equipmentBoard');
    if (!board) return;

    var category = board.getAttribute('data-category');
    if (!category) return;

    state.mode = board.getAttribute('data-mode') === 'grid' ? 'grid' : 'sidebar';

    fetch('/api/equipment?category=' + encodeURIComponent(category))
      .then(function (res) {
        if (!res.ok) throw new Error('load failed');
        return res.json();
      })
      .then(function (items) {
        mount(mergeCatalogWithDb(category, items), category);
      })
      .catch(function () {
        mount(getFallbackItems(category), category);
      });
  }

  document.addEventListener('DOMContentLoaded', loadEquipment);
  document.addEventListener('languagechange', loadEquipment);
  window.addEventListener('hashchange', function () {
    if (!state.items.length || state.mode !== 'sidebar') return;
    var slug = window.location.hash.replace(/^#/, '');
    if (slug && slug !== state.activeSlug) {
      selectEquipment(slug, state.items, false);
    }
  });

  window.equipmentLoader = { loadEquipment: loadEquipment };
})();
