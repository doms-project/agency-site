// Admin password check against ADMIN_PASSWORD_HASH (made by scripts/hash-admin-password.mjs).
// Format: scrypt:<N>:<r>:<p>:<salt base64url>:<hash base64url>
// (colons, not "$": Next's .env loader expands "$name" sequences.)
import 'server-only'
import { scrypt, timingSafeEqual } from 'node:crypto'

const MAX_N = 2 ** 17

function parseHash(stored) {
  const parts = typeof stored === 'string' ? stored.trim().split(':') : []
  if (parts.length !== 6 || parts[0] !== 'scrypt') return null
  const [N, r, p] = parts.slice(1, 4).map(Number)
  if (![N, r, p].every(Number.isSafeInteger) || N < 2 ** 14 || N > MAX_N || (N & (N - 1)) !== 0 || r < 1 || r > 32 || p < 1 || p > 4) return null
  const salt = Buffer.from(parts[4], 'base64url')
  const hash = Buffer.from(parts[5], 'base64url')
  if (salt.length < 16 || hash.length < 32) return null
  return { N, r, p, salt, hash }
}

export function isPasswordConfigured() {
  return parseHash(process.env.ADMIN_PASSWORD_HASH) !== null
}

export function verifyAdminPassword(password) {
  const parsed = parseHash(process.env.ADMIN_PASSWORD_HASH)
  if (!parsed || typeof password !== 'string' || password.length === 0 || password.length > 256) {
    return Promise.resolve(false)
  }
  const { N, r, p, salt, hash } = parsed
  return new Promise((resolve) => {
    scrypt(password.normalize('NFKC'), salt, hash.length, { N, r, p, maxmem: 256 * N * r + 1024 * 1024 }, (err, derived) => {
      resolve(!err && derived.length === hash.length && timingSafeEqual(derived, hash))
    })
  })
}
