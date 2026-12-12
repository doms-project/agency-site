// Site-wide first-touch attribution: UTM parameters, landing URL and external referrer.
//
// Browser side: components/AttributionCapture.jsx calls captureAttribution() once on the first page of a
// visit and stores the result in sessionStorage; forms send attributionPayload() with their request.
// Server side: every form route runs cleanAttribution() on what it receives (never trust the browser).
//
// Shared by browser and server, so: no secrets, no Node APIs. No personal data is collected: only the
// five UTM parameters, our own landing page (path + UTM parameters only) and the referring page
// (origin + path, no query string). Values that look like an email address are dropped.

export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']
export const ATTRIBUTION_STORAGE_KEY = 'yo_attribution_v1'
export const MAX_UTM_LENGTH = 200
export const MAX_URL_LENGTH = 500
const MAX_RAW_LENGTH = 4000 // whole attribution payload (JSON) accepted by the server

const UTM_LABELS = {
  utm_source: 'UTM source',
  utm_medium: 'UTM medium',
  utm_campaign: 'UTM campaign',
  utm_term: 'UTM term',
  utm_content: 'UTM content',
}

const empty = () => ({ utm: {}, landingUrl: '', referrer: '' })

// One UTM value: printable text, single spaces, length-limited; '' when it looks like an email address.
export function cleanUtmValue(value) {
  if (typeof value !== 'string') return ''
  // eslint-disable-next-line no-control-regex
  const text = value.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_UTM_LENGTH)
  return text.includes('@') ? '' : text
}

function parseHttpUrl(value) {
  if (typeof value !== 'string' || !value || value.length > 2000) return null
  try {
    const url = new URL(value)
    if (!/^https?:$/.test(url.protocol) || url.username || url.password) return null
    return url
  } catch {
    return null
  }
}

// Page URL → origin + path + only the UTM parameters (cleaned). '' if not an http(s) URL.
export function cleanLandingUrl(value) {
  const url = parseHttpUrl(value)
  if (!url) return ''
  const keep = new URLSearchParams()
  for (const key of UTM_KEYS) {
    const v = cleanUtmValue(url.searchParams.get(key) || '')
    if (v) keep.set(key, v)
  }
  const query = keep.toString()
  return `${url.origin}${url.pathname}${query ? `?${query}` : ''}`.slice(0, MAX_URL_LENGTH)
}

// Referring page → origin + path (no query string, no fragment). '' if not an http(s) URL.
export function cleanReferrer(value) {
  const url = parseHttpUrl(value)
  return url ? `${url.origin}${url.pathname}`.slice(0, MAX_URL_LENGTH) : ''
}

/**
 * Server-side validation of what a form sent as `attribution` (object, or JSON string from FormData).
 * Unknown keys are ignored; every value is cleaned and length-limited. Never throws.
 * @returns {{ utm: Record<string,string>, landingUrl: string, referrer: string }}
 */
export function cleanAttribution(raw) {
  let value = raw
  if (typeof value === 'string') {
    if (value.length > MAX_RAW_LENGTH) return empty()
    try {
      value = JSON.parse(value)
    } catch {
      return empty()
    }
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return empty()
  const source = value.utm && typeof value.utm === 'object' ? value.utm : value
  const utm = {}
  for (const key of UTM_KEYS) {
    const v = cleanUtmValue(source[key])
    if (v) utm[key] = v
  }
  return { utm, landingUrl: cleanLandingUrl(value.landingUrl), referrer: cleanReferrer(value.referrer) }
}

export const hasAttribution = (a) => Boolean(a && (Object.keys(a.utm || {}).length || a.landingUrl || a.referrer))

/** Readable lines for a HighLevel note: one per value that is set. */
export function attributionLines(a) {
  if (!hasAttribution(a)) return []
  return [
    ...UTM_KEYS.filter((key) => a.utm?.[key]).map((key) => `${UTM_LABELS[key]}: ${a.utm[key]}`),
    a.landingUrl ? `Landing URL: ${a.landingUrl}` : null,
    `Referrer: ${a.referrer || '(direct / none)'}`,
  ].filter(Boolean)
}

/** Note body for forms without their own note; '' when there is nothing to record. */
export function attributionNote(a, formName) {
  const lines = attributionLines(a)
  return lines.length ? [`Visit source (first page of the visit) - ${formName}`, ...lines].join('\n') : ''
}

// ---------- Browser only ----------

// The first-touch record for the current page: UTMs from the URL, landing URL, external referrer only.
function fromCurrentPage() {
  const { href, host } = window.location
  const params = new URL(href).searchParams
  const utm = {}
  for (const key of UTM_KEYS) {
    const v = cleanUtmValue(params.get(key) || '')
    if (v) utm[key] = v
  }
  let referrer = ''
  const ref = parseHttpUrl(document.referrer)
  if (ref && ref.host !== host) referrer = cleanReferrer(document.referrer) // internal navigation is not a referrer
  return { utm, landingUrl: cleanLandingUrl(href), referrer }
}

function readStored() {
  try {
    const stored = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY)
    return stored ? cleanAttribution(stored) : null
  } catch {
    return null // storage blocked (privacy mode, iframe): fall back to the current page
  }
}

/**
 * Saves the first page of the visit (first touch wins: an existing record is never overwritten in the
 * same session). Returns the record in effect. Safe to call more than once.
 */
export function captureAttribution() {
  if (typeof window === 'undefined') return empty()
  const stored = readStored()
  if (stored) return stored
  const record = fromCurrentPage()
  try {
    window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(record))
  } catch {
    // storage unavailable: the forms still send the current page's values
  }
  return record
}

/** What forms send as `attribution` (plain object; FormData forms send JSON.stringify of it). */
export function attributionPayload() {
  if (typeof window === 'undefined') return empty()
  return captureAttribution()
}
