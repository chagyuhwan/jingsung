(function () {
  function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function t(key, fallback) {
    return window.i18n ? window.i18n.t(key) : fallback;
  }

  function renderBadge(isImportant) {
    if (!isImportant) return '';
    return '<span class="notice-board__badge">' + escapeHtml(t('notice.important', '중요')) + '</span>';
  }

  function renderList(posts, listEl) {
    var emptyMsg = t('notice.empty', '등록된 공지가 없습니다.');
    if (!posts.length) {
      listEl.innerHTML = '<li class="notice-board__empty">' + emptyMsg + '</li>';
      return;
    }

    listEl.innerHTML = posts.map(function (post) {
      return (
        '<li class="notice-board__item">' +
          '<a href="' + escapeHtml(post.url) + '" class="notice-board__link">' +
            '<span class="notice-board__subject-wrap">' +
              renderBadge(post.is_important) +
              '<span class="notice-board__subject">' + escapeHtml(post.title) + '</span>' +
            '</span>' +
            '<time class="notice-board__date" datetime="' + escapeHtml(post.date) + '">' + escapeHtml(post.date) + '</time>' +
          '</a>' +
        '</li>'
      );
    }).join('');
  }

  function loadBoardList() {
    var listEl = document.getElementById('noticeBoardList');
    if (!listEl) return;

    fetch('/api/notices')
      .then(function (res) {
        if (!res.ok) throw new Error('load failed');
        return res.json();
      })
      .then(function (data) {
        renderList(data.posts || [], listEl);
      })
      .catch(function () {
        var errorMsg = t('notice.error', '공지를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
        listEl.innerHTML = '<li class="notice-board__empty">' + errorMsg + '</li>';
      });
  }

  function loadPostDetail() {
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');
    var titleEl = document.getElementById('noticePostTitle');
    var dateEl = document.getElementById('noticePostDate');
    var contentEl = document.getElementById('noticePostContent');
    var badgeEl = document.getElementById('noticePostBadge');
    if (!id || !titleEl || !contentEl) return;

    fetch('/api/notices/' + encodeURIComponent(id))
      .then(function (res) {
        if (!res.ok) throw new Error('load failed');
        return res.json();
      })
      .then(function (post) {
        titleEl.textContent = post.title || '';
        if (badgeEl) {
          badgeEl.hidden = !post.is_important;
        }
        if (dateEl) {
          dateEl.textContent = post.date || '';
          dateEl.setAttribute('datetime', post.date || '');
        }
        contentEl.textContent = post.content || '';
        document.title = (post.title || '공지사항') + ' - (주)진성플랜트';
      })
      .catch(function () {
        titleEl.textContent = t('notice.error', '공지를 불러오지 못했습니다.');
        contentEl.textContent = '';
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('noticeBoardList')) loadBoardList();
    if (document.getElementById('noticePostContent')) loadPostDetail();
  });
})();
