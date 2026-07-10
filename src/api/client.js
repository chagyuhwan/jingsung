const API_BASE = '/api'

function formatRequestError(status, data, rawText) {
  if (data?.error) return data.error
  if (status === 401) return '아이디 또는 비밀번호가 올바르지 않습니다.'
  if (status >= 500) {
    return '서버에 연결할 수 없습니다. 터미널에서 npm run dev 를 실행해 주세요.'
  }
  if (rawText && !rawText.startsWith('{')) {
    return '서버 응답 오류가 발생했습니다. API 서버 상태를 확인해 주세요.'
  }
  return `요청 실패 (${status})`
}

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(`${API_BASE}${path}`, {
      credentials: 'include',
      headers: {
        ...(options.body && !(options.body instanceof FormData)
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...options.headers,
      },
      ...options,
    })
  } catch {
    throw new Error('API 서버에 연결할 수 없습니다. 터미널에서 npm run dev 를 실행해 주세요.')
  }

  const rawText = await res.text()
  let data = {}
  if (rawText) {
    try {
      data = JSON.parse(rawText)
    } catch {
      data = {}
    }
  }

  if (!res.ok) {
    throw new Error(formatRequestError(res.status, data, rawText))
  }
  return data
}

export const api = {
  login: (username, password) =>
    request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request('/admin/logout', { method: 'POST' }),
  checkAuth: () => request('/admin/me'),

  getAdminAccount: () => request('/admin/account'),
  updateAdminAccount: (data) =>
    request('/admin/account', { method: 'PATCH', body: JSON.stringify(data) }),

  uploadImage: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return request('/admin/upload', { method: 'POST', body: formData })
  },

  getEquipment: (category) =>
    request(`/equipment${category ? `?category=${encodeURIComponent(category)}` : ''}`),

  getAdminEquipment: (category) =>
    request(`/admin/equipment${category ? `?category=${encodeURIComponent(category)}` : ''}`),

  createEquipment: (data) =>
    request('/admin/equipment', { method: 'POST', body: JSON.stringify(data) }),

  updateEquipment: (id, data) =>
    request(`/admin/equipment/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  deleteEquipment: (id) =>
    request(`/admin/equipment/${id}`, { method: 'DELETE' }),

  getNotices: (limit) =>
    request(`/notices${limit ? `?limit=${encodeURIComponent(limit)}` : ''}`),

  getNotice: (id) => request(`/notices/${id}`),

  getAdminNotices: () => request('/admin/notices'),

  createNotice: (data) =>
    request('/admin/notices', { method: 'POST', body: JSON.stringify(data) }),

  updateNotice: (id, data) =>
    request(`/admin/notices/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  deleteNotice: (id) =>
    request(`/admin/notices/${id}`, { method: 'DELETE' }),
}
