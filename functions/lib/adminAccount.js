import { hashPassword, verifyPassword } from './password.js'

export function getEnvCredentials(env) {
  return {
    username: env.ADMIN_USERNAME || 'admin',
    password: env.ADMIN_PASSWORD || 'admin123',
  }
}

export async function loadAdminAccount(env) {
  try {
    return await env.DB.prepare(
      'SELECT username, password_hash FROM admin_account WHERE id = 1',
    ).first()
  } catch {
    return null
  }
}

export async function getAdminUsername(env) {
  const stored = await loadAdminAccount(env)
  if (stored?.username) return stored.username
  return getEnvCredentials(env).username
}

export async function verifyAdminCredentials(env, username, password) {
  const stored = await loadAdminAccount(env)
  if (stored) {
    if (username !== stored.username) return false
    return verifyPassword(password, stored.password_hash)
  }

  const envCred = getEnvCredentials(env)
  return username === envCred.username && password === envCred.password
}

export async function updateAdminAccount(env, { currentPassword, newUsername, newPassword }) {
  if (!currentPassword) {
    throw new Error('현재 비밀번호를 입력해 주세요.')
  }

  const stored = await loadAdminAccount(env)
  const envCred = getEnvCredentials(env)
  const currentUsername = stored?.username || envCred.username

  let validCurrent = false
  if (stored) {
    validCurrent = await verifyPassword(currentPassword, stored.password_hash)
  } else {
    validCurrent = currentPassword === envCred.password
  }
  if (!validCurrent) {
    throw new Error('현재 비밀번호가 올바르지 않습니다.')
  }

  const username = (newUsername?.trim() || currentUsername).trim()
  if (username.length < 2) {
    throw new Error('아이디는 2자 이상이어야 합니다.')
  }

  let passwordHash
  const nextPassword = newPassword?.trim() || ''
  if (nextPassword) {
    if (nextPassword.length < 6) {
      throw new Error('새 비밀번호는 6자 이상이어야 합니다.')
    }
    passwordHash = await hashPassword(nextPassword)
  } else if (stored) {
    passwordHash = stored.password_hash
  } else {
    passwordHash = await hashPassword(envCred.password)
  }

  await env.DB.prepare(`
    INSERT INTO admin_account (id, username, password_hash, updated_at)
    VALUES (1, ?, ?, datetime('now'))
    ON CONFLICT(id) DO UPDATE SET
      username = excluded.username,
      password_hash = excluded.password_hash,
      updated_at = datetime('now')
  `).bind(username, passwordHash).run()

  return { username }
}
