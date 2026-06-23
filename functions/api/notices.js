const BLOG_ID = 'kumhontc';
const BLOG_URL = 'https://blog.naver.com/kumhontc';
const MAX_POSTS = 5;

function formatDate(rawDate) {
  const parts = String(rawDate).match(/\d+/g) || [];
  if (parts.length >= 3) {
    return `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
  }
  return String(rawDate).trim();
}

function decodeTitle(title) {
  return decodeURIComponent(String(title || '')).replace(/\+/g, ' ');
}

async function fetchPosts() {
  const url =
    `https://blog.naver.com/PostTitleListAsync.naver?blogId=${BLOG_ID}` +
    `&currentPage=1&categoryNo=0&countPerPage=${MAX_POSTS}`;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      Referer: `https://blog.naver.com/${BLOG_ID}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Naver blog API responded with ${response.status}`);
  }

  const raw = await response.text();
  let data;

  try {
    data = JSON.parse(raw);
  } catch {
    const match = raw.match(/"postList"\s*:\s*(\[.*?\])\s*,\s*"countPerPage"/s);
    if (!match) {
      throw new Error('Failed to parse Naver blog response');
    }
    data = { postList: JSON.parse(match[1]) };
  }

  return (data.postList || []).slice(0, MAX_POSTS).map((item) => ({
    title: decodeTitle(item.title),
    date: formatDate(item.addDate),
    url: `https://blog.naver.com/${BLOG_ID}/${item.logNo}`,
  }));
}

export async function onRequestGet() {
  try {
    const posts = await fetchPosts();
    return Response.json(
      { blogUrl: BLOG_URL, posts },
      { headers: { 'Cache-Control': 'no-cache' } }
    );
  } catch (error) {
    return Response.json(
      { blogUrl: BLOG_URL, posts: [], error: String(error.message || error) },
      { status: 502, headers: { 'Cache-Control': 'no-cache' } }
    );
  }
}
