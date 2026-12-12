// Mocked HighLevel tests: shared contact update (all forms), Get Started fields by id + note,
// admin booking status / reschedule sync.
//
// Run from the repo root (the Get Started mapping is read from ./lib/ghlGetStartedFields.json):
//   node --test tests/
//
// fetch is replaced by a mock: nothing leaves the machine, any URL outside the mock base throws,
// and the token is a fake TEST value. No Next.js build or server is needed.
import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const MOCK = 'http://ghl.mock.invalid'
// Set before the libs are imported: lib/ghlIntegration.js reads its env at load time.
Object.assign(process.env, {
  GHL_API_URL: MOCK,
  GHL_API_KEY: 'TEST-fake-token',
  GHL_LOCATION_ID: 'TEST-location',
  GHL_PIPELINE_ID: 'TEST-pipeline',
  GHL_STAGE_ID: 'TEST-stage',
})

const calls = []
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
let handler = () => json(404, { message: 'mock: no handler' })

globalThis.fetch = async (url, options = {}) => {
  const href = String(url)
  if (!href.startsWith(MOCK)) throw new Error(`test tried to reach a real URL: ${href}`)
  const u = new URL(href)
  const call = {
    method: options.method || 'GET',
    path: u.pathname,
    query: u.search,
    body: options.body ? JSON.parse(options.body) : undefined,
    auth: options.headers?.Authorization,
    signal: options.signal,
  }
  calls.push(call)
  return handler(call)
}

const { ghlRateLimiter } = await import('../lib/utils/rateLimiter.js')
ghlRateLimiter.maxRequests = Number.MAX_SAFE_INTEGER // the real limiter allows 10/min; tests must not wait
const { createContact, createOpportunity } = await import('../lib/ghlIntegration.js')
const gs = await import('../lib/ghlGetStarted.js')
const { addAttributionNote } = await import('../lib/ghlAttributionNote.js')

const IDS = {
  preferredDate: 'ZRYva72lDtQRfsNMIU3s',
  preferredTime: 'ummuIBRoOGI4I9jvMhhC',
  timezone: '2NeB3pcHk8JqZGJQ8tmx',
  message: '8MEJ3oDqqDXQC0EP8Fyy',
  bookingStatus: 'zA7HqKLillsm8pGrsdmD',
}
const SCHEDULING_KEYS = /preferred_date|preferred_time|web_form_timezone|scheduled_datetime/
const hasEmptyString = (obj) => Object.values(obj || {}).some((v) => v === '')

const contactInput = (over = {}) => ({
  ownerContact: 'TEST Person',
  email: 'test+ghl-mocked@example.com',
  phone: '+15550100199',
  businessName: '',
  businessAddress: '',
  source: 'Get Started Form',
  tags: ['Get Started Form', 'Strategy Call', 'New Lead'],
  // Old Get Started inputs: must no longer become contact custom fields.
  preferredDate: '2027-01-05',
  preferredTime: '10:00',
  timezone: 'America/New_York',
  ...over,
})

beforeEach(() => {
  calls.length = 0
  handler = () => json(404, { message: 'mock: no handler' })
  gs.resetGetStartedFieldMap()
})

// ---------- 1. Shared contact create / update ----------

test('new contact: one POST, no empty strings, tags + source kept, no scheduling keys', async () => {
  handler = (c) => (c.method === 'POST' && c.path === '/contacts/' ? json(201, { contact: { id: 'c-new' } }) : json(404, {}))
  const contact = await createContact(contactInput())
  assert.equal(contact.id, 'c-new')
  assert.equal(calls.length, 1)
  const b = calls[0].body
  assert.equal(calls[0].auth, 'Bearer TEST-fake-token')
  assert.equal(hasEmptyString(b), false, `empty strings sent: ${JSON.stringify(b)}`)
  assert.equal('lastName' in b, false)
  assert.equal('companyName' in b, false)
  assert.equal(b.firstName, 'TEST Person')
  assert.equal(b.source, 'Get Started Form')
  assert.equal(b.locationId, 'TEST-location')
  assert.deepEqual(b.tags, ['Get Started Form', 'Strategy Call', 'New Lead'])
  assert.equal((b.customFields || []).some((f) => SCHEDULING_KEYS.test(f.key || '')), false)
})

test('existing contact (400 + meta.contactId): PUT without source/tags/locationId/empty strings, then POST tags', async () => {
  handler = (c) => {
    if (c.method === 'POST' && c.path === '/contacts/') {
      return json(400, { statusCode: 400, message: 'This location does not allow duplicated contacts.', meta: { contactId: 'c-old', matchingField: 'email' } })
    }
    if (c.method === 'PUT' && c.path === '/contacts/c-old') return json(200, { contact: { id: 'c-old' } })
    if (c.method === 'POST' && c.path === '/contacts/c-old/tags') return json(201, { tags: c.body.tags })
    return json(404, {})
  }
  const contact = await createContact(contactInput())
  assert.equal(contact.id, 'c-old')
  assert.deepEqual(calls.map((c) => `${c.method} ${c.path}`), ['POST /contacts/', 'PUT /contacts/c-old', 'POST /contacts/c-old/tags'])
  const put = calls[1].body
  assert.equal('source' in put, false, 'source must not be overwritten')
  assert.equal('tags' in put, false, 'tags must not be replaced by the PUT')
  assert.equal('locationId' in put, false)
  assert.equal(hasEmptyString(put), false, `empty strings sent: ${JSON.stringify(put)}`)
  assert.equal(put.firstName, 'TEST Person')
  assert.deepEqual(calls[2].body, { tags: ['Get Started Form', 'Strategy Call', 'New Lead'] })
})

test('existing contact: a failing tags call is retried, logged, and does not fail the contact', async () => {
  handler = (c) => {
    if (c.method === 'POST' && c.path === '/contacts/') return json(400, { message: 'dup', meta: { contactId: 'c-old' } })
    if (c.method === 'PUT') return json(200, { contact: { id: 'c-old' } })
    if (c.path === '/contacts/c-old/tags') return json(500, { message: 'TEST tag failure' })
    return json(404, {})
  }
  const contact = await createContact(contactInput())
  assert.equal(contact.id, 'c-old')
  assert.equal(calls.filter((c) => c.path === '/contacts/c-old/tags').length, 2, 'tags call retried once on 5xx')
})

test('existing contact without tags: no tags call', async () => {
  handler = (c) => {
    if (c.method === 'POST' && c.path === '/contacts/') return json(400, { message: 'dup', meta: { contactId: 'c-old' } })
    if (c.method === 'PUT') return json(200, { contact: { id: 'c-old' } })
    return json(404, {})
  }
  await createContact(contactInput({ tags: [] }))
  assert.equal(calls.some((c) => c.path.endsWith('/tags')), false)
})

// ---------- 2. Get Started opportunity fields by id ----------

test('getStartedFields: ids from lib/ghlGetStartedFields.json, empty values skipped', () => {
  const fields = gs.getStartedFields({ preferredDate: '2027-01-05', preferredTime: '10:00', timezone: 'America/New_York', message: '', bookingStatus: 'pending' })
  assert.deepEqual(fields, [
    { id: IDS.preferredDate, field_value: '2027-01-05' },
    { id: IDS.preferredTime, field_value: '10:00' },
    { id: IDS.timezone, field_value: 'America/New_York' },
    { id: IDS.bookingStatus, field_value: 'pending' },
  ])
})

test('Get Started opportunity: only the five fields by id, no business_name / message keys', async () => {
  handler = (c) => (c.method === 'POST' && c.path === '/opportunities/' ? json(201, { opportunity: { id: 'o-1' } }) : json(404, {}))
  const customFieldsById = gs.getStartedFields({
    preferredDate: '2027-01-05', preferredTime: '10:00', timezone: 'America/New_York', message: 'TEST message', bookingStatus: 'pending',
  })
  const opp = await createOpportunity('c-new', { ownerContact: 'TEST Person', source: 'Get Started Form', customFieldsById }, [], null, 'TEST-gs-stage')
  assert.equal(opp.id, 'o-1')
  const b = calls[0].body
  assert.equal(b.name, 'Strategy Call - TEST Person')
  assert.equal(b.pipelineId, 'TEST-pipeline')
  assert.equal(b.pipelineStageId, 'TEST-gs-stage')
  assert.equal(b.contactId, 'c-new')
  assert.ok(b.customFields.every((f) => f.id && !f.key), JSON.stringify(b.customFields))
  assert.deepEqual(Object.fromEntries(b.customFields.map((f) => [f.id, f.field_value])), {
    [IDS.preferredDate]: '2027-01-05',
    [IDS.preferredTime]: '10:00',
    [IDS.timezone]: 'America/New_York',
    [IDS.message]: 'TEST message',
    [IDS.bookingStatus]: 'pending',
  })
})

// ---------- 3. Note ----------

test('Get Started note: date, time, timezone, message, terms, booking id', async () => {
  const body = gs.buildGetStartedNote({ preferredDate: '2027-01-05', preferredTime: '10:00', timezone: 'America/New_York', message: 'TEST message', agreeToTerms: true, bookingId: 'b-123' })
  for (const line of ['Preferred date: 2027-01-05', 'Preferred time: 10:00', 'Timezone: America/New_York', 'Message: TEST message', 'Agreed to terms: Yes', 'Booking id: b-123']) {
    assert.ok(body.includes(line), `missing "${line}" in note`)
  }
  assert.ok(gs.buildGetStartedNote({ agreeToTerms: false }).includes('Booking id: not saved'))

  handler = (c) => (c.method === 'POST' && c.path === '/contacts/c-1/notes' ? json(201, { note: { id: 'n-1' } }) : json(404, {}))
  await gs.addContactNote('c-1', body)
  assert.deepEqual(calls[0].body, { body })
  assert.ok(calls[0].signal, 'note call uses the timeout helper (abort signal)')
})

test('note failure surfaces as an error the route can catch (retried on 5xx)', async () => {
  handler = () => json(500, { message: 'TEST note failure' })
  await assert.rejects(gs.addContactNote('c-1', 'x'), (e) => e.status === 500 && e.step === 'addNote')
  assert.equal(calls.length, 2)
})

// ---------- 4. Admin sync ----------

test('status change: PUT with only name + Booking Status field (no status, no won/lost, no value)', async () => {
  handler = (c) => (c.method === 'PUT' && c.path === '/opportunities/o-1' ? json(200, { opportunity: { id: 'o-1' } }) : json(404, {}))
  await gs.syncBookingStatus('o-1', 'TEST Person', 'cancelled')
  assert.equal(calls.length, 1)
  assert.deepEqual(calls[0].body, {
    name: '❌ Strategy Call - TEST Person',
    customFields: [{ id: IDS.bookingStatus, field_value: 'cancelled' }],
  })
  assert.ok(calls[0].signal, 'uses the timeout helper')
})

test('status change: retried once on 503, then succeeds', async () => {
  let n = 0
  handler = () => (++n === 1 ? json(503, { message: 'busy' }) : json(200, {}))
  await gs.syncBookingStatus('o-1', 'TEST Person', 'confirmed')
  assert.equal(calls.length, 2)
})

test('status change: 4xx is not retried and is reported', async () => {
  handler = () => json(422, { message: 'bad' })
  await assert.rejects(gs.syncBookingStatus('o-1', 'TEST Person', 'confirmed'), (e) => e.status === 422)
  assert.equal(calls.length, 1)
})

test('reschedule: PUT with only date, time and timezone fields', async () => {
  handler = (c) => (c.method === 'PUT' && c.path === '/opportunities/o-1' ? json(200, {}) : json(404, {}))
  await gs.syncBookingSchedule('o-1', { date: '2027-01-12', time: '14:30', timezone: 'America/Chicago' })
  assert.deepEqual(calls[0].body, {
    customFields: [
      { id: IDS.preferredDate, field_value: '2027-01-12' },
      { id: IDS.preferredTime, field_value: '14:30' },
      { id: IDS.timezone, field_value: 'America/Chicago' },
    ],
  })
})

test('reschedule note text', () => {
  assert.equal(
    gs.buildRescheduleNote({ date: '2027-01-05', time: '10:00', timezone: 'America/New_York' }, { date: '2027-01-12', time: '14:30', timezone: 'America/New_York' }),
    'Rescheduled from 2027-01-05 10:00 (America/New_York) to 2027-01-12 14:30 (America/New_York)'
  )
})

// ---------- Mapping file missing / for another location ----------

async function inTempDir(setup, fn) {
  const dir = mkdtempSync(path.join(tmpdir(), 'ghl-gs-test-'))
  const cwd = process.cwd()
  try {
    setup(dir)
    process.chdir(dir)
    gs.resetGetStartedFieldMap()
    await fn()
  } finally {
    process.chdir(cwd)
    gs.resetGetStartedFieldMap()
    rmSync(dir, { recursive: true, force: true })
  }
}

test('no mapping file: no fields, reschedule sync refused, status sync renames only', async () => {
  await inTempDir(() => {}, async () => {
    assert.deepEqual(gs.getStartedFields({ preferredDate: '2027-01-05', bookingStatus: 'pending' }), [])
    await assert.rejects(gs.syncBookingSchedule('o-1', { date: '2027-01-12', time: '14:30', timezone: 'America/New_York' }), /not mapped/)
    assert.equal(calls.length, 0)
    handler = () => json(200, {})
    await gs.syncBookingStatus('o-1', 'TEST Person', 'confirmed')
    assert.deepEqual(calls[0].body, { name: '✅ Strategy Call - TEST Person' })
  })
})

test('mapping written for another location is ignored', async () => {
  await inTempDir((dir) => {
    mkdirSync(path.join(dir, 'lib'))
    writeFileSync(path.join(dir, 'lib', 'ghlGetStartedFields.json'), JSON.stringify({ locationId: 'other-location', fields: { preferredDate: { id: 'x', model: 'opportunity' } } }))
  }, async () => {
    assert.deepEqual(gs.getStartedFields({ preferredDate: '2027-01-05' }), [])
  })
})

// ---------- First-touch attribution (UTMs / landing URL / referrer) ----------

const ATTRIBUTION = {
  utm: { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'TEST-campaign' },
  landingUrl: 'https://www.yomarketingco.com/seo?utm_source=google&utm_medium=cpc&utm_campaign=TEST-campaign&gclid=1',
  referrer: 'https://www.google.com/search?q=private',
}

test('Get Started note appends the cleaned attribution lines', () => {
  const body = gs.buildGetStartedNote({ preferredDate: '2027-01-05', preferredTime: '10:00', timezone: 'America/New_York', agreeToTerms: true, attribution: { utm: { utm_source: 'google' }, landingUrl: 'https://www.yomarketingco.com/?utm_source=google', referrer: 'https://www.google.com/search' } })
  assert.ok(body.includes('UTM source: google'))
  assert.ok(body.includes('Landing URL: https://www.yomarketingco.com/?utm_source=google'))
  assert.ok(body.includes('Referrer: https://www.google.com/search'))
  assert.ok(!gs.buildGetStartedNote({ agreeToTerms: true }).includes('UTM'), 'no attribution → no extra lines')
})

test('addAttributionNote: one cleaned note on the contact (other forms)', async () => {
  handler = (c) => (c.method === 'POST' && c.path === '/contacts/c-9/notes' ? json(201, { note: { id: 'n' } }) : json(404, {}))
  assert.equal(await addAttributionNote('c-9', ATTRIBUTION, 'SEO Services form'), true)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].body.body, [
    'Visit source (first page of the visit) - SEO Services form',
    'UTM source: google',
    'UTM medium: cpc',
    'UTM campaign: TEST-campaign',
    'Landing URL: https://www.yomarketingco.com/seo?utm_source=google&utm_medium=cpc&utm_campaign=TEST-campaign',
    'Referrer: https://www.google.com/search',
  ].join('\n'))
})

test('addAttributionNote accepts the JSON string sent by FormData forms', async () => {
  handler = () => json(201, {})
  assert.equal(await addAttributionNote('c-9', JSON.stringify(ATTRIBUTION), 'Website Survey form'), true)
  assert.ok(calls[0].body.body.includes('UTM campaign: TEST-campaign'))
})

test('addAttributionNote: nothing sent without a contact or without any value', async () => {
  assert.equal(await addAttributionNote(null, ATTRIBUTION, 'X'), false)
  assert.equal(await addAttributionNote('c-9', undefined, 'X'), false)
  assert.equal(await addAttributionNote('c-9', 'not json', 'X'), false)
  assert.equal(calls.length, 0)
})

test('addAttributionNote never throws: a failing note returns false', async () => {
  handler = () => json(500, { message: 'TEST note failure' })
  assert.equal(await addAttributionNote('c-9', ATTRIBUTION, 'Lead Capture form'), false)
  assert.equal(calls.length, 2, 'retried once on 5xx')
})
