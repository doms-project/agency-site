// Admin session: a signed, stateless cookie.
// Format: v1.<expiresAtMs>.<nonce>.<hmac>, HMAC-SHA256 with ADMIN_SESSION_SECRET (base64url).
// Web Crypto only, so it runs in middleware (Edge) and in Node route handlers alike.
// Rotating ADMIN_SESSION_SECRET signs every admin out.

export const ADMIN_COOKIE = '__Host-yo_admin'
export const SESSION_TTL_SECONDS = 8 * 60 * 60 // 8 hours

const enc = new TextEncoder()

function b64url(bytes) {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromB64url(str) {
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

async function hmacKey() {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret || secret.length < 32) return null // unset or too short: no sessions at all
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
}

export async function createSessionToken() {
  const key = await hmacKey()
  if (!key) throw new Error('ADMIN_SESSION_SECRET is not set (min 32 characters)')
  const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000
  const nonce = b64url(crypto.getRandomValues(new Uint8Array(16)))
  const body = `v1.${expiresAt}.${nonce}`
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(body)))
  return `${body}.${b64url(sig)}`
}

// True only for an unexpired token signed with the current secret.
export async function verifySessionToken(token) {
  try {
    if (typeof token !== 'string' || token.length > 256) return false
    const parts = token.split('.')
    if (parts.length !== 4 || parts[0] !== 'v1') return false
    const expiresAt = Number(parts[1])
    if (!Number.isSafeInteger(expiresAt) || expiresAt <= Date.now()) return false
    if (expiresAt > Date.now() + SESSION_TTL_SECONDS * 1000 + 60_000) return false
    const key = await hmacKey()
    if (!key) return false
    // crypto.subtle.verify compares in constant time.
    return await crypto.subtle.verify('HMAC', key, fromB64url(parts[3]), enc.encode(parts.slice(0, 3).join('.')))
  } catch {
    return false
  }
}

export async function isAdminRequest(request) {
  return verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value)
}

export function sessionCookie(value) {
  return {
    name: ADMIN_COOKIE,
    value,
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  }
}

export function clearedSessionCookie() {
  return { ...sessionCookie(''), maxAge: 0 }
}

// Reject cross-site state-changing requests (on top of SameSite=Strict).
export function isSameOrigin(request) {
  const origin = request.headers.get('origin')
  if (!origin) return true // same-origin fetches from older browsers / server-to-server
  try {
    return new URL(origin).host === request.headers.get('host')
  } catch {
    return false
  }
}

export function unauthorized() {
  return Response.json({ success: false, error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } })
}
