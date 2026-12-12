import { NextResponse } from 'next/server'
import { verifyAdminPassword, isPasswordConfigured } from '@/lib/adminPassword'
import { createSessionToken, sessionCookie, isSameOrigin } from '@/lib/adminSession'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Rate limit on failed attempts. In memory, so it is per server instance: it slows guessing,
// it is not a global counter. Long random passwords are the real protection.
const WINDOW_MS = 15 * 60 * 1000
const MAX_FAILS_PER_IP = 5
const MAX_FAILS_GLOBAL = 50
const failsByIp = new Map() // ip -> [timestamps]
let globalFails = []

function clientIp(request) {
  const fwd = request.headers.get('x-forwarded-for')
  return (fwd ? fwd.split(',')[0] : request.headers.get('x-real-ip') || 'unknown').trim()
}

function recent(list, now) {
  return (list || []).filter((t) => now - t < WINDOW_MS)
}

function retryAfterSeconds(list, now) {
  return Math.max(1, Math.ceil((WINDOW_MS - (now - Math.min(...list))) / 1000))
}

function json(body, status, headers = {}) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
}

export async function POST(request) {
  if (!isSameOrigin(request)) return json({ success: false, error: 'Forbidden' }, 403)

  if (!isPasswordConfigured() || (process.env.ADMIN_SESSION_SECRET || '').length < 32) {
    console.error('admin login: ADMIN_PASSWORD_HASH or ADMIN_SESSION_SECRET is missing or invalid')
    return json({ success: false, error: 'Admin login is not configured' }, 503)
  }

  const now = Date.now()
  const ip = clientIp(request)
  const ipFails = recent(failsByIp.get(ip), now)
  globalFails = recent(globalFails, now)
  if (ipFails.length >= MAX_FAILS_PER_IP || globalFails.length >= MAX_FAILS_GLOBAL) {
    const list = ipFails.length >= MAX_FAILS_PER_IP ? ipFails : globalFails
    const wait = retryAfterSeconds(list, now)
    return json({ success: false, error: 'Too many attempts. Try again later.' }, 429, { 'Retry-After': String(wait) })
  }

  let password
  try {
    password = (await request.json())?.password
  } catch {
    return json({ success: false, error: 'Invalid request' }, 400)
  }

  const ok = await verifyAdminPassword(password)
  if (!ok) {
    ipFails.push(now)
    failsByIp.set(ip, ipFails)
    globalFails.push(now)
    if (failsByIp.size > 10_000) failsByIp.clear() // memory cap
    console.warn('admin login: failed attempt')
    return json({ success: false, error: 'Incorrect password' }, 401)
  }

  failsByIp.delete(ip)
  const res = json({ success: true }, 200)
  res.cookies.set(sessionCookie(await createSessionToken()))
  return res
}
