const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Credentials': 'true',
}

export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  })
}

export function error(message, status = 400) {
  return json({ error: message }, status)
}

export function handleOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS })
}

export function mapEquipment(row) {
  return {
    id: row.id,
    category: row.category,
    slug: row.slug,
    name_ko: row.name_ko,
    name_en: row.name_en || '',
    image_url: row.image_url || '',
    sort_order: row.sort_order,
    link_url: row.link_url || '',
    is_external_link: Boolean(row.is_external_link),
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

export function mapNotice(row, { includeContent = false } = {}) {
  const date = row.created_at?.slice(0, 10) || ''
  const item = {
    id: row.id,
    title: row.title,
    date,
    url: `/notice/post.html?id=${row.id}`,
    is_published: Boolean(row.is_published),
    is_important: Boolean(row.is_important),
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
  if (includeContent) {
    item.content = row.content || ''
  }
  return item
}
