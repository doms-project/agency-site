// Tests for lib/attribution.js: server-side cleaning, note text, and first-touch capture in the browser
// (window / document / sessionStorage are faked). No network. Run from the repo root:
//   node --test tests/
import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'

const {
  cleanAttribution,
  cleanUtmValue,
  cleanLandingUrl,
  cleanReferrer,
  attributionLines,
  attributionNote,
  captureAttribution,
  attributionPayload,
  ATTRIBUTION_STORAGE_KEY,
  MAX_UTM_LENGTH,
} = await import('../lib/attribution.js')

// ---------- server-side cleaning ----------

test('cleanAttribution keeps the five UTMs, landing URL and referrer', () => {
  const a = cleanAttribution({
    utm: { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'TEST-spring', utm_term: 'roofing seo', utm_content: 'ad-1', other: 'x' },
    landingUrl: 'https://www.yomarketingco.com/seo?utm_source=google&gclid=abc&email=a%40b.com',
    referrer: 'https://www.google.com/search?q=private+query',
  })
  assert.deepEqual(a.utm, { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'TEST-spring', utm_term: 'roofing seo', utm_content: 'ad-1' })
  assert.equal(a.landingUrl, 'https://www.yomarketingco.com/seo?utm_source=google')
  assert.equal(a.referrer, 'https://www.google.com/search')
})

test('cleanAttribution accepts the JSON string FormData forms send', () => {
  const a = cleanAttribution(JSON.stringify({ utm: { utm_source: 'fb' }, landingUrl: 'https://x.example/', referrer: '' }))
  assert.deepEqual(a, { utm: { utm_source: 'fb' }, landingUrl: 'https://x.example/', referrer: '' })
})

test('cleanAttribution rejects junk without throwing', () => {
  const none = { utm: {}, landingUrl: '', referrer: '' }
  for (const raw of [undefined, null, '', 'not json', '[1,2]', [1], 42, 'x'.repeat(5000), { landingUrl: 'javascript:alert(1)', referrer: 'ftp://x.example/a' }]) {
    assert.deepEqual(cleanAttribution(raw), none, `input ${String(raw).slice(0, 30)}`)
  }
})

test('UTM values: email-like dropped, control chars collapsed, length-limited', () => {
  assert.equal(cleanUtmValue('someone@example.com'), '')
  assert.equal(cleanUtmValue('  spring\n\tsale  '), 'spring sale')
  assert.equal(cleanUtmValue('x'.repeat(500)).length, MAX_UTM_LENGTH)
  assert.equal(cleanUtmValue(123), '')
})

test('landing URL keeps only UTM params; credentials and non-http rejected; referrer has no query', () => {
  assert.equal(cleanLandingUrl('https://site.example/a/b?plan=growth&utm_medium=email&fbclid=1#top'), 'https://site.example/a/b?utm_medium=email')
  assert.equal(cleanLandingUrl('https://user:pw@site.example/'), '')
  assert.equal(cleanLandingUrl('data:text/html,hi'), '')
  assert.equal(cleanReferrer('https://l.facebook.com/l.php?u=https%3A%2F%2Fx'), 'https://l.facebook.com/l.php')
  assert.ok(cleanLandingUrl(`https://site.example/${'p'.repeat(800)}`).length <= 500)
})

test('note lines and note text', () => {
  const a = cleanAttribution({ utm: { utm_source: 'google', utm_campaign: 'TEST' }, landingUrl: 'https://site.example/?utm_source=google&utm_campaign=TEST', referrer: '' })
  assert.deepEqual(attributionLines(a), [
    'UTM source: google',
    'UTM campaign: TEST',
    'Landing URL: https://site.example/?utm_source=google&utm_campaign=TEST',
    'Referrer: (direct / none)',
  ])
  assert.ok(attributionNote(a, 'SEO Services form').startsWith('Visit source (first page of the visit) - SEO Services form\nUTM source: google'))
  assert.equal(attributionNote(cleanAttribution(null), 'X'), '')
  assert.deepEqual(attributionLines(undefined), [])
})

// ---------- browser: first touch in sessionStorage ----------

function fakeBrowser({ href, referrer = '', storage = 'ok' }) {
  const store = new Map()
  const sessionStorage = {
    getItem: (k) => { if (storage === 'blocked') throw new Error('SecurityError'); return store.has(k) ? store.get(k) : null },
    setItem: (k, v) => { if (storage === 'blocked') throw new Error('SecurityError'); store.set(k, String(v)) },
  }
  const url = new URL(href)
  globalThis.window = { location: { href, host: url.host }, sessionStorage }
  globalThis.document = { referrer }
  return {
    store,
    navigate(nextHref, nextReferrer) {
      const u = new URL(nextHref)
      globalThis.window.location = { href: nextHref, host: u.host }
      globalThis.document.referrer = nextReferrer
    },
  }
}

afterEach(() => {
  delete globalThis.window
  delete globalThis.document
})

test('first page of the visit is saved: UTMs, landing URL (UTMs only), external referrer (no query)', () => {
  const b = fakeBrowser({
    href: 'https://www.yomarketingco.com/pricing?utm_source=google&utm_medium=cpc&utm_campaign=TEST&gclid=xyz',
    referrer: 'https://www.google.com/search?q=roof+repair',
  })
  const a = captureAttribution()
  assert.deepEqual(a.utm, { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'TEST' })
  assert.equal(a.landingUrl, 'https://www.yomarketingco.com/pricing?utm_source=google&utm_medium=cpc&utm_campaign=TEST')
  assert.equal(a.referrer, 'https://www.google.com/search')
  assert.deepEqual(JSON.parse(b.store.get(ATTRIBUTION_STORAGE_KEY)), a)
})

test('first touch wins: later pages in the same session do not overwrite', () => {
  const b = fakeBrowser({ href: 'https://www.yomarketingco.com/?utm_source=newsletter', referrer: '' })
  captureAttribution()
  b.navigate('https://www.yomarketingco.com/audit?utm_source=other', 'https://www.bing.com/search?q=x')
  const a = attributionPayload()
  assert.deepEqual(a.utm, { utm_source: 'newsletter' })
  assert.equal(a.landingUrl, 'https://www.yomarketingco.com/?utm_source=newsletter')
  assert.equal(a.referrer, '')
})

test('internal referrer is not recorded', () => {
  fakeBrowser({ href: 'https://www.yomarketingco.com/seo', referrer: 'https://www.yomarketingco.com/' })
  assert.equal(captureAttribution().referrer, '')
})

test('storage blocked: still returns the current page values, never throws', () => {
  fakeBrowser({ href: 'https://www.yomarketingco.com/?utm_source=x', referrer: '', storage: 'blocked' })
  assert.deepEqual(attributionPayload().utm, { utm_source: 'x' })
})

test('a tampered stored record is cleaned when read back', () => {
  const b = fakeBrowser({ href: 'https://www.yomarketingco.com/', referrer: '' })
  b.store.set(ATTRIBUTION_STORAGE_KEY, JSON.stringify({ utm: { utm_source: 'me@example.com', utm_medium: 'ok' }, landingUrl: 'javascript:x', referrer: 'https://r.example/p?q=1' }))
  assert.deepEqual(captureAttribution(), { utm: { utm_medium: 'ok' }, landingUrl: '', referrer: 'https://r.example/p' })
})

test('without a window (server render) it returns an empty record', () => {
  assert.deepEqual(captureAttribution(), { utm: {}, landingUrl: '', referrer: '' })
})
