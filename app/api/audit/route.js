import { NextResponse } from 'next/server'
import { createHash } from 'node:crypto'
import { HONEYPOT_FIELD, validateAudit } from '@/lib/auditForm'
import { cleanAttribution, hasAttribution } from '@/lib/attribution'
import {
  addAuditNote,
  auditFieldMap,
  buildAuditContact,
  buildAuditNote,
  buildAuditOpportunityFields,
  createAuditOpportunity,
  isGuaranteeIneligible,
  missingAuditConfig,
  upsertAuditContact,
} from '@/lib/ghlAudit'

// Free audit form → HighLevel (contact + opportunity with the answers + backup note). No Supabase.
// Logs carry no personal data: only outcome, step and HTTP status.

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

const MAX_BODY_BYTES = 16 * 1024
const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 } // per IP, per server instance
const DEDUPE_MS = 10 * 60 * 1000
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']
const KEEP_PARAMS = [...UTM_KEYS, 'plan']

// In-memory, per instance: best effort against bursts and double sends, not a hard guarantee.
const hits = new Map() // ip hash → request times
const recent = new Map() // ip hash + submission id → { promise, at }

const MESSAGES = {
  invalid: 'Please fix the highlighted fields.',
  rateLimited: 'Too many requests. Please wait a few minutes and try again.',
  failed: "We couldn't send your request. Please try again.",
  unavailable: 'The audit form is temporarily unavailable. Please try again shortly.',
}

function clientKey(request) {
  const ip =
    request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  return createHash('sha256').update(ip).digest('hex').slice(0, 24)
}

function isRateLimited(key, now = Date.now()) {
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (now - times[times.length - 1] > RATE_LIMIT.windowMs) hits.delete(k)
  }
  const times = (hits.get(key) || []).filter((t) => now - t < RATE_LIMIT.windowMs)
  if (times.length >= RATE_LIMIT.max) {
    hits.set(key, times)
    return Math.ceil((RATE_LIMIT.windowMs - (now - times[0])) / 1000)
  }
  times.push(now)
  hits.set(key, times)
  return 0
}

// Keep only the page path plus plan/UTM parameters; drop anything else a URL might carry.
function attribution(raw) {
  const out = { landingUrl: '', referrer: '', utm: {} }
  try {
    const url = new URL(String(raw.landingUrl || '').slice(0, 2000))
    if (/^https?:$/.test(url.protocol)) {
      const keep = new URLSearchParams()
      for (const [key, value] of url.searchParams) {
        if (!KEEP_PARAMS.includes(key) || !value) continue
        keep.set(key, value.slice(0, 200))
        if (UTM_KEYS.includes(key)) out.utm[key] = value.slice(0, 200)
      }
      out.landingUrl = `${url.origin}${url.pathname}${keep.size ? `?${keep}` : ''}`
    }
  } catch {}
  try {
    const ref = new URL(String(raw.referrer || '').slice(0, 2000))
    if (/^https?:$/.test(ref.protocol)) out.referrer = `${ref.origin}${ref.pathname}`.slice(0, 500)
  } catch {}
  // No UTMs on this /audit URL: use the visit's first page (site-wide, sessionStorage), validated
  // and length-limited server-side. UTMs on the /audit URL itself always win.
  if (!Object.keys(out.utm).length) {
    const saved = cleanAttribution(raw.attribution)
    if (hasAttribution(saved)) {
      out.utm = saved.utm
      out.landingUrl = saved.landingUrl || out.landingUrl
      out.referrer = saved.referrer
    }
  }
  return out
}

async function capture(data, raw) {
  const meta = { ...attribution(raw), submittedAt: new Date().toISOString() }
  const contact = await upsertAuditContact(buildAuditContact(data, meta))
  const opportunity = await createAuditOpportunity(contact.id, data.business, buildAuditOpportunityFields(data, meta))
  let note = 'added'
  try {
    await addAuditNote(contact.id, buildAuditNote(data, meta))
  } catch (error) {
    note = `failed (${error.status || 'network'})` // contact and opportunity already captured
  }
  console.info('[audit] captured', {
    contact: contact.created ? 'created' : 'updated',
    opportunity: opportunity.existing ? 'existing' : 'created',
    note,
    fields: auditFieldMap() ? 'mapped' : 'note only',
    guaranteeIneligible: isGuaranteeIneligible(data.revenue),
  })
  return { ok: true }
}

export async function POST(request) {
  const contentType = request.headers.get('content-type') || ''
  const isForm = contentType.includes('application/x-www-form-urlencoded')
  // Without JavaScript the form posts here directly: answer with a redirect back to the page.
  const reply = (status, body, headers) => {
    if (isForm) return NextResponse.redirect(new URL(`/audit?sent=${body.ok ? 1 : 0}`, request.url), 303)
    return NextResponse.json(body, { status, headers })
  }

  const origin = request.headers.get('origin')
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get('host')) return reply(403, { error: MESSAGES.failed })
    } catch {
      return reply(403, { error: MESSAGES.failed })
    }
  }

  if (Number(request.headers.get('content-length') || 0) > MAX_BODY_BYTES) {
    return reply(413, { error: MESSAGES.invalid })
  }
  let raw
  try {
    const text = await request.text()
    if (text.length > MAX_BODY_BYTES) return reply(413, { error: MESSAGES.invalid })
    if (contentType.includes('application/json')) raw = JSON.parse(text)
    else if (isForm) raw = Object.fromEntries(new URLSearchParams(text))
    else return reply(415, { error: MESSAGES.invalid })
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('not an object')
  } catch {
    return reply(400, { error: MESSAGES.invalid })
  }

  const key = clientKey(request)
  const retryAfter = isRateLimited(key)
  if (retryAfter) {
    console.warn('[audit] rate limited')
    return reply(429, { error: MESSAGES.rateLimited }, { 'Retry-After': String(retryAfter) })
  }

  // Honeypot filled: look successful to the bot, send nothing.
  if (typeof raw[HONEYPOT_FIELD] === 'string' && raw[HONEYPOT_FIELD].trim()) {
    console.info('[audit] dropped (honeypot)')
    return reply(200, { ok: true })
  }

  const { errors, data } = validateAudit(raw)
  if (Object.keys(errors).length) {
    console.info('[audit] invalid', { fields: Object.keys(errors) })
    return reply(400, { error: MESSAGES.invalid, fieldErrors: errors })
  }

  const missing = missingAuditConfig()
  if (missing.length) {
    console.error('[audit] HighLevel not configured; missing:', missing.join(', '))
    return reply(503, { error: MESSAGES.unavailable, retry: true })
  }

  // Same submission id from the same client (double click, retry after success): reuse the first result.
  const submissionId = typeof raw.submissionId === 'string' && /^[\w-]{8,64}$/.test(raw.submissionId) ? raw.submissionId : null
  const dedupeKey = submissionId && `${key}:${submissionId}`
  const now = Date.now()
  for (const [k, entry] of recent) if (now - entry.at > DEDUPE_MS) recent.delete(k)

  let pending = dedupeKey && recent.get(dedupeKey)?.promise
  if (pending) console.info('[audit] duplicate submission reused')
  else {
    pending = capture(data, raw)
    if (dedupeKey) {
      recent.set(dedupeKey, { promise: pending, at: now })
      pending.catch(() => recent.delete(dedupeKey)) // a failed attempt can be retried
    }
  }

  try {
    return reply(200, await pending)
  } catch (error) {
    console.error('[audit] HighLevel failed', { step: error.step || 'unknown', status: error.status || 'network' })
    return reply(502, { error: MESSAGES.failed, retry: true })
  }
}
