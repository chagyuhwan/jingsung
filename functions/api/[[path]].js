import {
  createToken,
  requireAdmin,
  authCookieHeader,
  clearAuthCookieHeader,
} from '../lib/auth.js'
import { json, error, handleOptions, mapEquipment, mapNotice } from '../lib/response.js'
import {
  verifyAdminCredentials,
  getAdminUsername,
  updateAdminAccount,
} from '../lib/adminAccount.js'

function parsePath(params) {
  const pathParam = params.path
  if (Array.isArray(pathParam)) return pathParam.filter(Boolean)
  return (pathParam || '').split('/').filter(Boolean)
}

export async function onRequest(context) {
  const { request, env, params } = context
  const method = request.method

  if (method === 'OPTIONS') return handleOptions()

  const pathParts = parsePath(params)
  const route = pathParts.join('/')

  try {
    if (route.startsWith('images/') && method === 'GET') {
      return handleGetImage(env, pathParts.slice(1).join('/'))
    }

    if (route === 'equipment' && method === 'GET') {
      return handlePublicEquipment(env, request)
    }

    if (route === 'notices' && method === 'GET') {
      return handlePublicNotices(env, request)
    }
    if (route.startsWith('notices/') && method === 'GET') {
      return handlePublicNotice(env, pathParts[1])
    }

    if (route === 'admin/login' && method === 'POST') {
      return handleLogin(request, env)
    }
    if (route === 'admin/logout' && method === 'POST') {
      return json({ ok: true }, 200, { 'Set-Cookie': clearAuthCookieHeader() })
    }
    if (route === 'admin/me' && method === 'GET') {
      const authed = await requireAdmin(request, env)
      if (!authed) return error('Unauthorized', 401)
      const username = await getAdminUsername(env)
      return json({ ok: true, username })
    }

    const authed = await requireAdmin(request, env)
    if (!authed) return error('Unauthorized', 401)

    if (route === 'admin/upload' && method === 'POST') {
      return handleUpload(request, env)
    }

    if (route === 'admin/equipment' && method === 'GET') {
      return handleAdminEquipment(env, request)
    }
    if (route === 'admin/equipment' && method === 'POST') {
      return handleCreateEquipment(request, env)
    }
    if (route.startsWith('admin/equipment/')) {
      const id = pathParts[2]
      if (method === 'PUT') return handleUpdateEquipment(request, env, id)
      if (method === 'DELETE') return handleDeleteEquipment(env, id)
    }

    if (route === 'admin/notices' && method === 'GET') {
      return handleAdminNotices(env)
    }
    if (route === 'admin/notices' && method === 'POST') {
      return handleCreateNotice(request, env)
    }
    if (route.startsWith('admin/notices/')) {
      const id = pathParts[2]
      if (method === 'PUT') return handleUpdateNotice(request, env, id)
      if (method === 'DELETE') return handleDeleteNotice(env, id)
    }

    if (route === 'admin/account' && method === 'GET') {
      const username = await getAdminUsername(env)
      return json({ username })
    }
    if (route === 'admin/account' && method === 'PATCH') {
      return handleUpdateAdminAccount(request, env)
    }

    return error('Not found', 404)
  } catch (e) {
    console.error(e)
    return error(e.message || 'Internal server error', 500)
  }
}

async function handleLogin(request, env) {
  let body
  try {
    body = await request.json()
  } catch {
    return error('요청 형식이 올바르지 않습니다.', 400)
  }

  const inputUsername = body.username?.trim() || ''
  const inputPassword = body.password || ''
  const valid = await verifyAdminCredentials(env, inputUsername, inputPassword)
  if (!valid) {
    return error('Invalid credentials', 401)
  }

  const token = await createToken(env)
  return json({ ok: true }, 200, { 'Set-Cookie': authCookieHeader(token) })
}

async function handlePublicEquipment(env, request) {
  const url = new URL(request.url)
  const category = url.searchParams.get('category')
  let query = 'SELECT * FROM equipment_items'
  const bindings = []
  if (category) {
    query += ' WHERE category = ?'
    bindings.push(category)
  }
  query += ' ORDER BY category ASC, sort_order ASC, id ASC'
  const { results } = await env.DB.prepare(query).bind(...bindings).all()
  return json(results.map(mapEquipment))
}

async function handleAdminEquipment(env, request) {
  const url = new URL(request.url)
  const category = url.searchParams.get('category')
  let query = 'SELECT * FROM equipment_items'
  const bindings = []
  if (category) {
    query += ' WHERE category = ?'
    bindings.push(category)
  }
  query += ' ORDER BY category ASC, sort_order ASC, id ASC'
  const { results } = await env.DB.prepare(query).bind(...bindings).all()
  return json(results.map(mapEquipment))
}

async function handleCreateEquipment(request, env) {
  let body
  try {
    body = await request.json()
  } catch {
    return error('Invalid JSON', 400)
  }

  const category = body.category?.trim()
  const slug = body.slug?.trim()
  const name_ko = body.name_ko?.trim()
  if (!category || !slug || !name_ko) {
    return error('category, slug, name_ko are required', 400)
  }

  try {
    const result = await env.DB.prepare(`
      INSERT INTO equipment_items (category, slug, name_ko, name_en, image_url, sort_order, link_url, is_external_link)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      category,
      slug,
      name_ko,
      body.name_en?.trim() || '',
      body.image_url?.trim() || '',
      Number(body.sort_order) || 0,
      body.link_url?.trim() || '',
      body.is_external_link ? 1 : 0,
    ).run()

    const row = await env.DB.prepare('SELECT * FROM equipment_items WHERE id = ?').bind(result.meta.last_row_id).first()
    return json(mapEquipment(row), 201)
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) {
      return error('이미 등록된 카테고리입니다.', 400)
    }
    throw e
  }
}

async function handleUpdateEquipment(request, env, id) {
  let body
  try {
    body = await request.json()
  } catch {
    return error('Invalid JSON', 400)
  }

  const existing = await env.DB.prepare('SELECT * FROM equipment_items WHERE id = ?').bind(id).first()
  if (!existing) return error('Not found', 404)

  try {
    await env.DB.prepare(`
      UPDATE equipment_items SET
        category = ?,
        slug = ?,
        name_ko = ?,
        name_en = ?,
        image_url = ?,
        sort_order = ?,
        link_url = ?,
        is_external_link = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `).bind(
      body.category?.trim() ?? existing.category,
      body.slug?.trim() ?? existing.slug,
      body.name_ko?.trim() ?? existing.name_ko,
      body.name_en?.trim() ?? existing.name_en,
      body.image_url?.trim() ?? existing.image_url,
      body.sort_order !== undefined ? Number(body.sort_order) : existing.sort_order,
      body.link_url?.trim() ?? existing.link_url,
      body.is_external_link !== undefined ? (body.is_external_link ? 1 : 0) : existing.is_external_link,
      id,
    ).run()
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) {
      return error('이미 등록된 카테고리입니다.', 400)
    }
    throw e
  }

  const row = await env.DB.prepare('SELECT * FROM equipment_items WHERE id = ?').bind(id).first()
  return json(mapEquipment(row))
}

async function handleDeleteEquipment(env, id) {
  const existing = await env.DB.prepare('SELECT id FROM equipment_items WHERE id = ?').bind(id).first()
  if (!existing) return error('Not found', 404)
  await env.DB.prepare('DELETE FROM equipment_items WHERE id = ?').bind(id).run()
  return json({ ok: true })
}

async function handleUpload(request, env) {
  const formData = await request.formData()
  const file = formData.get('file')
  if (!file || typeof file === 'string') {
    return error('file is required')
  }

  const maxSize = 5 * 1024 * 1024
  if (file.size > maxSize) {
    return error('파일 크기는 5MB 이하여야 합니다.', 400)
  }

  const mimeType = file.type || ''
  if (mimeType && !mimeType.startsWith('image/')) {
    return error('이미지 파일만 업로드할 수 있습니다.', 400)
  }

  const ext = file.name.split('.').pop() || 'jpg'
  const key = `uploads/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`

  if (env.BUCKET) {
    await env.BUCKET.put(key, file.stream(), {
      httpMetadata: { contentType: file.type || 'image/jpeg' },
    })
    const url = `/api/images/${key}`
    return json({ url, key })
  }

  const buffer = await file.arrayBuffer()
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  const base64 = btoa(binary)
  const dataUrl = `data:${file.type || 'image/jpeg'};base64,${base64}`
  return json({ url: dataUrl, key, fallback: true })
}

async function handleGetImage(env, key) {
  if (!env.BUCKET || !key) return error('Not found', 404)
  const object = await env.BUCKET.get(key)
  if (!object) return error('Not found', 404)
  return new Response(object.body, {
    headers: {
      'Content-Type': object.httpMetadata?.contentType || 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000',
    },
  })
}

async function handlePublicNotices(env, request) {
  const url = new URL(request.url)
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit')) || 0, 0), 100)
  let query = 'SELECT * FROM notice_posts WHERE is_published = 1 ORDER BY is_important DESC, created_at DESC, id DESC'
  if (limit > 0) query += ` LIMIT ${limit}`
  const { results } = await env.DB.prepare(query).all()
  const posts = results.map((row) => mapNotice(row))
  return json({ boardUrl: '/notice/index.html', posts }, 200, { 'Cache-Control': 'no-cache' })
}

async function handlePublicNotice(env, id) {
  const row = await env.DB.prepare(
    'SELECT * FROM notice_posts WHERE id = ? AND is_published = 1',
  ).bind(id).first()
  if (!row) return error('Not found', 404)
  return json(mapNotice(row, { includeContent: true }), 200, { 'Cache-Control': 'no-cache' })
}

async function handleAdminNotices(env) {
  const { results } = await env.DB.prepare(
    'SELECT * FROM notice_posts ORDER BY is_important DESC, created_at DESC, id DESC',
  ).all()
  return json(results.map((row) => mapNotice(row, { includeContent: true })))
}

async function handleCreateNotice(request, env) {
  let body
  try {
    body = await request.json()
  } catch {
    return error('Invalid JSON', 400)
  }

  const title = body.title?.trim()
  if (!title) return error('title is required', 400)

  const result = await env.DB.prepare(`
    INSERT INTO notice_posts (title, content, is_published, is_important)
    VALUES (?, ?, ?, ?)
  `).bind(
    title,
    body.content?.trim() || '',
    body.is_published === false ? 0 : 1,
    body.is_important ? 1 : 0,
  ).run()

  const row = await env.DB.prepare('SELECT * FROM notice_posts WHERE id = ?').bind(result.meta.last_row_id).first()
  return json(mapNotice(row, { includeContent: true }), 201)
}

async function handleUpdateNotice(request, env, id) {
  let body
  try {
    body = await request.json()
  } catch {
    return error('Invalid JSON', 400)
  }

  const existing = await env.DB.prepare('SELECT * FROM notice_posts WHERE id = ?').bind(id).first()
  if (!existing) return error('Not found', 404)

  await env.DB.prepare(`
    UPDATE notice_posts SET
      title = ?,
      content = ?,
      is_published = ?,
      is_important = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).bind(
    body.title?.trim() ?? existing.title,
    body.content?.trim() ?? existing.content,
    body.is_published !== undefined ? (body.is_published ? 1 : 0) : existing.is_published,
    body.is_important !== undefined ? (body.is_important ? 1 : 0) : existing.is_important,
    id,
  ).run()

  const row = await env.DB.prepare('SELECT * FROM notice_posts WHERE id = ?').bind(id).first()
  return json(mapNotice(row, { includeContent: true }))
}

async function handleDeleteNotice(env, id) {
  const existing = await env.DB.prepare('SELECT id FROM notice_posts WHERE id = ?').bind(id).first()
  if (!existing) return error('Not found', 404)
  await env.DB.prepare('DELETE FROM notice_posts WHERE id = ?').bind(id).run()
  return json({ ok: true })
}

async function handleUpdateAdminAccount(request, env) {
  let body
  try {
    body = await request.json()
  } catch {
    return error('Invalid JSON', 400)
  }
  try {
    const result = await updateAdminAccount(env, {
      currentPassword: body.current_password || body.currentPassword,
      newUsername: body.new_username || body.newUsername,
      newPassword: body.new_password || body.newPassword,
    })
    return json(result)
  } catch (e) {
    return error(e.message, 400)
  }
}
