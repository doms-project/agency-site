/**
 * HighLevel side of the Get Started (strategy call) form and of the admin booking sync. Server only.
 *
 * Opportunity custom fields are identified by id from lib/ghlGetStartedFields.json (no hard-coded ids,
 * no key guessing). Every call here uses the same rate limiter, timeout and retry (429/5xx) as the
 * create calls. Nothing here logs personal data; errors carry only the step and HTTP status.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { retryWithBackoff } from './utils/retry.js'
import { fetchWithTimeout } from './utils/timeout.js'
import { handleGHLResponse } from './utils/ghlErrorHandler.js'
import { ghlRateLimiter } from './utils/rateLimiter.js'
import { attributionLines } from './attribution.js'

const REQUEST_TIMEOUT = 10000 // per HighLevel call

// Internal names in lib/ghlGetStartedFields.json (all opportunity fields).
export const GET_STARTED_FIELDS = ['preferredDate', 'preferredTime', 'timezone', 'message', 'bookingStatus']

const env = (name) => (process.env[name] || '').trim()

let fieldMap // undefined = not loaded yet, null = no usable mapping

/**
 * { name: id } from lib/ghlGetStartedFields.json, or null when the file is missing, unreadable or
 * written for another location. Read once per server instance. Without it the contact, opportunity
 * and note are still created; only the opportunity custom fields are left out.
 */
export function getStartedFieldMap() {
  if (fieldMap !== undefined) return fieldMap
  fieldMap = null
  try {
    const file = JSON.parse(readFileSync(path.join(process.cwd(), 'lib', 'ghlGetStartedFields.json'), 'utf8'))
    if (file.locationId && file.locationId !== env('GHL_LOCATION_ID')) {
      console.warn('[get-started] lib/ghlGetStartedFields.json is for another location; custom fields skipped')
      return fieldMap
    }
    const map = {}
    for (const [name, f] of Object.entries(file.fields || {})) {
      if (GET_STARTED_FIELDS.includes(name) && typeof f?.id === 'string' && f.id && (!f.model || f.model === 'opportunity')) {
        map[name] = f.id
      }
    }
    if (Object.keys(map).length) fieldMap = map
  } catch (error) {
    console.warn(`[get-started] no usable lib/ghlGetStartedFields.json (${error.code || error.name}); custom fields skipped`)
  }
  return fieldMap
}

// Test hook: forget the cached mapping so the next call reads the file again.
export function resetGetStartedFieldMap() {
  fieldMap = undefined
}

/** [{ id, field_value }] for the mapped fields that have a value. */
export function getStartedFields(values) {
  const map = getStartedFieldMap()
  if (!map) return []
  return GET_STARTED_FIELDS.filter((name) => map[name] && values[name] !== undefined && values[name] !== null && String(values[name]).trim() !== '')
    .map((name) => ({ id: map[name], field_value: String(values[name]).trim() }))
}

async function ghl(method, urlPath, body, step) {
  const apiUrl = env('GHL_API_URL') || 'https://services.leadconnectorhq.com'
  await ghlRateLimiter.waitForSlot()
  try {
    return await retryWithBackoff(
      async () => {
        const response = await fetchWithTimeout(
          `${apiUrl}${urlPath}`,
          {
            method,
            headers: {
              Authorization: `Bearer ${env('GHL_API_KEY')}`,
              'Content-Type': 'application/json',
              Version: '2021-07-28',
            },
            body: body ? JSON.stringify(body) : undefined,
          },
          REQUEST_TIMEOUT
        )
        // Inside the retry so 429/5xx are retried; other 4xx are not (see utils/retry.js).
        await handleGHLResponse(response, { operation: step })
        return response.json().catch(() => ({}))
      },
      2,
      500
    )
  } catch (error) {
    error.step = step // callers log only the step and status
    throw error
  }
}

function requireConfig() {
  if (!env('GHL_API_KEY') || !env('GHL_LOCATION_ID')) throw new Error('GoHighLevel API credentials not configured')
}

/** One note on a contact. */
export async function addContactNote(contactId, body) {
  requireConfig()
  if (!contactId) throw new Error('Contact ID is required')
  return ghl('POST', `/contacts/${encodeURIComponent(contactId)}/notes`, { body }, 'addNote')
}

/**
 * Readable record of one Get Started request (backup of the opportunity fields). `attribution` is the
 * cleaned first-touch record (lib/attribution.js cleanAttribution); its lines are appended when set.
 */
export function buildGetStartedNote({ preferredDate, preferredTime, timezone, message, agreeToTerms, bookingId, attribution }) {
  return [
    'Strategy call request (Get Started form)',
    `Preferred date: ${preferredDate || 'n/a'}`,
    `Preferred time: ${preferredTime || 'n/a'}`,
    `Timezone: ${timezone || 'n/a'}`,
    `Message: ${message ? String(message).trim() : '(none)'}`,
    `Agreed to terms: ${agreeToTerms ? 'Yes' : 'No'}`,
    `Booking id: ${bookingId || 'not saved'}`,
    ...attributionLines(attribution),
  ].join('\n')
}

const when = ({ date, time, timezone }) => `${date || '?'} ${time || '?'}${timezone ? ` (${timezone})` : ''}`

export function buildRescheduleNote(from, to) {
  return `Rescheduled from ${when(from)} to ${when(to)}`
}

const STATUS_EMOJI = { pending: '📅', confirmed: '✅', completed: '🎉', cancelled: '❌' }

export function strategyCallName(contactName, status) {
  const name = typeof contactName === 'string' && contactName.trim() ? contactName.trim() : 'New Lead'
  return `${STATUS_EMOJI[status] || '📋'} Strategy Call - ${name}`
}

/**
 * Admin status change → opportunity: only the Booking Status field and the name. The opportunity's
 * own status (open/won/lost/abandoned), stage and value are not sent, so they stay as they are.
 */
export async function syncBookingStatus(opportunityId, contactName, status) {
  requireConfig()
  if (!opportunityId) throw new Error('Opportunity ID is required')
  const customFields = getStartedFields({ bookingStatus: status })
  if (!customFields.length) console.warn('[admin] Booking Status field not mapped; only the opportunity name is updated')
  const body = { name: strategyCallName(contactName, status), ...(customFields.length ? { customFields } : {}) }
  await ghl('PUT', `/opportunities/${encodeURIComponent(opportunityId)}`, body, 'updateBookingStatus')
  return { statusField: customFields.length > 0 }
}

/**
 * Admin reschedule → opportunity: preferred date, time and timezone fields only (nothing else is
 * sent, so status/stage/name stay as they are). Throws if none of the three fields is mapped.
 */
export async function syncBookingSchedule(opportunityId, { date, time, timezone }) {
  requireConfig()
  if (!opportunityId) throw new Error('Opportunity ID is required')
  const customFields = getStartedFields({ preferredDate: date, preferredTime: time, timezone })
  if (!customFields.length) throw new Error('Get Started schedule fields are not mapped (lib/ghlGetStartedFields.json)')
  await ghl('PUT', `/opportunities/${encodeURIComponent(opportunityId)}`, { customFields }, 'updateBookingSchedule')
  return { fields: customFields.length }
}
