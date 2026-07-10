const PBKDF2_ITERATIONS = 100000
const SALT_LENGTH = 16

function b64Encode(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
}

function b64Decode(str) {
  const padded = str + '='.repeat((4 - (str.length % 4)) % 4)
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0))
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH))
  const key = await deriveKey(password, salt)
  return `${b64Encode(salt)}:${b64Encode(key)}`
}

export async function verifyPassword(password, stored) {
  if (!password || !stored) return false
  const [saltB64, hashB64] = stored.split(':')
  if (!saltB64 || !hashB64) return false

  const salt = b64Decode(saltB64)
  const expected = b64Decode(hashB64)
  const actual = await deriveKey(password, salt)

  if (actual.length !== expected.length) return false
  let diff = 0
  for (let i = 0; i < actual.length; i++) {
    diff |= actual[i] ^ expected[i]
  }
  return diff === 0
}

async function deriveKey(password, salt) {
  const encoder = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  )
  return new Uint8Array(bits)
}
