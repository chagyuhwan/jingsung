(function () {
  const noticeList = document.getElementById('noticeList');
  const noticeMore = document.getElementById('noticeMore');

  if (!noticeList) return;

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function renderPosts(posts) {
    var emptyMsg = window.i18n ? window.i18n.t('notice.empty') : '등록된 공지가 없습니다.';
    if (!posts.length) {
      noticeList.innerHTML = '<li class="notice__empty">' + emptyMsg + '</li>';
      return;
    }

    noticeList.innerHTML = posts.map(function (post) {
      return (
        '<li class="notice__item">' +
          '<a href="' + escapeHtml(post.url) + '" target="_blank" rel="noopener noreferrer" class="notice__link">' +
            '<span class="notice__subject">' + escapeHtml(post.title) + '</span>' +
            '<time class="notice__date" datetime="' + escapeHtml(post.date) + '">' + escapeHtml(post.date) + '</time>' +
          '</a>' +
        '</li>'
      );
    }).join('');
  }

  function renderError() {
    var errorMsg = window.i18n ? window.i18n.t('notice.error') : '공지를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.';
    noticeList.innerHTML = '<li class="notice__empty">' + errorMsg + '</li>';
  }

  fetch('/api/notices')
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      if (noticeMore && data.blogUrl) {
        noticeMore.href = data.blogUrl;
      }
      renderPosts(data.posts || []);
    })
    .catch(function () {
      renderError();
    });
})();
