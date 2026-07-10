const TOKEN_COOKIE = 'admin_token'
const TOKEN_MAX_AGE = 60 * 60 * 24

function b64urlEncode(data) {
  if (typeof data === 'string') {
    return btoa(data).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  }
  const bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64urlDecode(str) {
  const padded = str + '='.repeat((4 - (str.length % 4)) % 4)
  return atob(padded.replace(/-/g, '+').replace(/_/g, '/'))
}

async function getSigningKey(secret) {
  const encoder = new TextEncoder()
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )
}

export async function createToken(env) {
  const secret = env.JWT_SECRET || env.ADMIN_PASSWORD || 'dev-secret'
  const payload = { role: 'admin', exp: Math.floor(Date.now() / 1000) + TOKEN_MAX_AGE }
  const header = b64urlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = b64urlEncode(JSON.stringify(payload))
  const data = `${header}.${body}`
  const key = await getSigningKey(secret)
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data))
  return `${data}.${b64urlEncode(sig)}`
}

export async function verifyToken(token, env) {
  if (!token) return false
  const parts = token.split('.')
  if (parts.length !== 3) return false

  const secret = env.JWT_SECRET || env.ADMIN_PASSWORD || 'dev-secret'
  const key = await getSigningKey(secret)
  const data = `${parts[0]}.${parts[1]}`
  const sigBytes = Uint8Array.from(b64urlDecode(parts[2]), (c) => c.charCodeAt(0))
  const valid = await crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(data))
  if (!valid) return false

  try {
    const payload = JSON.parse(b64urlDecode(parts[1]))
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return false
    return payload.role === 'admin'
  } catch {
    return false
  }
}

export function getTokenFromRequest(request) {
  const cookie = request.headers.get('Cookie') || ''
  const match = cookie.match(new RegExp(`${TOKEN_COOKIE}=([^;]+)`))
  return match ? match[1] : null
}

export function authCookieHeader(token) {
  return `${TOKEN_COOKIE}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${TOKEN_MAX_AGE}`
}

export function clearAuthCookieHeader() {
  return `${TOKEN_COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`
}

export async function requireAdmin(request, env) {
  const token = getTokenFromRequest(request)
  const ok = await verifyToken(token, env)
  if (!ok) return null
  return true
}
