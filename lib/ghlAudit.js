/**
 * HighLevel capture for the free audit form (app/api/audit/route.js). Server only.
 *
 * Answers go in the opportunity's custom fields (ids from lib/ghlAuditFields.json), consent in the
 * contact's; the contact note keeps a readable copy of everything as a backup.
 *
 * Same API, headers, retry/timeout/rate-limit helpers and duplicate-contact handling as
 * lib/ghlIntegration.js (createContact / createOpportunity), but without its request/response
 * logging: nothing here logs personal data. Errors carry only the step and HTTP status.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { retryWithBackoff } from './utils/retry.js'
import { fetchWithTimeout } from './utils/timeout.js'
import { GHLAPIError, handleGHLResponse } from './utils/ghlErrorHandler.js'
import { ghlRateLimiter } from './utils/rateLimiter.js'
import { formatPhoneNumber } from './utils/phoneFormatter.js'
import { AUDIT_CONSENT_VERSION, revenueUnderThreshold } from './auditForm.js'

const REQUEST_TIMEOUT = 10000 // per HighLevel call; the route allows 30s in total

export const AUDIT_SOURCE = 'Website Audit Form'
export const AUDIT_TAG = 'website-audit'
export const INELIGIBLE_TAG = 'guarantee-ineligible'

// Which value goes to which HighLevel custom field. Ids come from lib/ghlAuditFields.json, written by
// `node scripts/ghl-create-audit-fields.mjs --apply`. Answers go on the opportunity; only consent on the contact.
export const OPPORTUNITY_FIELDS = [
  'industry', 'revenue', 'leads', 'source', 'budget', 'goal', 'timeline', 'plan', 'notes',
  'landingUrl', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'referrer', 'submittedAt',
]
export const CONTACT_FIELDS = ['contactPermission', 'consentVersion']
export const MULTI_VALUE_SEPARATOR = ' | '

const FIELDS_FILE = path.join(process.cwd(), 'lib', 'ghlAuditFields.json')
let fieldMap // undefined = not loaded yet, null = no usable mapping

/**
 * { key: { id, model } } from lib/ghlAuditFields.json, or null when the file is missing, unreadable or
 * written for another location. Read once per server instance. Without it the contact, opportunity and
 * note are still created; the answers are then only in the note.
 */
export function auditFieldMap() {
  if (fieldMap !== undefined) return fieldMap
  fieldMap = null
  try {
    const file = JSON.parse(readFileSync(FIELDS_FILE, 'utf8'))
    if (file.locationId && file.locationId !== env('GHL_LOCATION_ID')) {
      console.warn('[audit] lib/ghlAuditFields.json is for another location; answers go to the note only')
      return fieldMap
    }
    const map = {}
    for (const [key, f] of Object.entries(file.fields || {})) {
      const model = OPPORTUNITY_FIELDS.includes(key) ? 'opportunity' : CONTACT_FIELDS.includes(key) ? 'contact' : null
      if (model && typeof f?.id === 'string' && f.id && (!f.model || f.model === model)) map[key] = { id: f.id, model }
    }
    if (Object.keys(map).length) fieldMap = map
  } catch (error) {
    console.warn(`[audit] no usable lib/ghlAuditFields.json (${error.code || error.name}); answers go to the note only`)
  }
  return fieldMap
}

// Text for a TEXT/LARGE_TEXT field: the exact label as submitted; multiple answers joined with " | ".
export function fieldText(value) {
  if (Array.isArray(value)) return value.map(fieldText).filter(Boolean).join(MULTI_VALUE_SEPARATOR)
  if (value === undefined || value === null || value === false) return ''
  return String(value).trim()
}

// [{ id, field_value }] for the mapped fields of one model that have a value.
function customFieldsFor(keys, values) {
  const map = auditFieldMap()
  if (!map) return []
  return keys
    .filter((key) => map[key] && fieldText(values[key]))
    .map((key) => ({ id: map[key].id, field_value: fieldText(values[key]) }))
}

// Every value, formatted for the TEXT fields: exact option labels, ISO 8601 UTC time.
function auditValues(data, meta) {
  return {
    industry: data.industry,
    revenue: data.revenue,
    leads: data.leads,
    source: data.source,
    budget: data.budget,
    goal: data.goal,
    timeline: data.timeline,
    plan: data.plan,
    notes: data.notes,
    landingUrl: meta.landingUrl,
    ...meta.utm,
    referrer: meta.referrer,
    submittedAt: new Date(meta.submittedAt).toISOString(),
    contactPermission: data.contact_permission ? 'Yes' : '',
    consentVersion: data.contact_permission ? AUDIT_CONSENT_VERSION : '',
  }
}

/** Opportunity custom fields (the audit answers); [] without lib/ghlAuditFields.json. */
export const buildAuditOpportunityFields = (data, meta) => customFieldsFor(OPPORTUNITY_FIELDS, auditValues(data, meta))

const env = (name) => (process.env[name] || '').trim()

// Audit pipeline/stage if both are set, otherwise the lead-capture pair. Never mixes the two.
export function auditPipeline() {
  if (env('GHL_AUDIT_PIPELINE_ID') && env('GHL_AUDIT_STAGE_ID')) {
    return { pipelineId: env('GHL_AUDIT_PIPELINE_ID'), stageId: env('GHL_AUDIT_STAGE_ID'), from: 'GHL_AUDIT_*' }
  }
  if (env('GHL_LEAD_CAPTURE_PIPELINE_ID') && env('GHL_LEAD_CAPTURE_STAGE_ID')) {
    return {
      pipelineId: env('GHL_LEAD_CAPTURE_PIPELINE_ID'),
      stageId: env('GHL_LEAD_CAPTURE_STAGE_ID'),
      from: 'GHL_LEAD_CAPTURE_*',
    }
  }
  return null
}

// Names (never values) of the settings that are missing.
export function missingAuditConfig() {
  const missing = ['GHL_API_KEY', 'GHL_LOCATION_ID'].filter((name) => !env(name))
  if (!auditPipeline()) missing.push('GHL_AUDIT_PIPELINE_ID + GHL_AUDIT_STAGE_ID (or GHL_LEAD_CAPTURE_PIPELINE_ID + GHL_LEAD_CAPTURE_STAGE_ID)')
  return missing
}

export const isGuaranteeIneligible = (revenue) => revenueUnderThreshold.includes(revenue)

async function ghl(method, path, body, step) {
  const apiUrl = env('GHL_API_URL') || 'https://services.leadconnectorhq.com'
  await ghlRateLimiter.waitForSlot()
  try {
    return await retryWithBackoff(
      async () => {
        const response = await fetchWithTimeout(
          `${apiUrl}${path}`,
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
    // Tag with the step; callers log only error.step and error.status (the message holds the response body).
    error.step = step
    throw error
  }
}

/**
 * Builds the HighLevel contact for a validated submission.
 * @param data   cleaned values from validateAudit()
 * @param meta   { landingUrl, referrer, utm: {utm_source…}, submittedAt }
 */
export function buildAuditContact(data, meta) {
  // Only the two consent fields live on the contact; the answers go on the opportunity.
  const customFields = customFieldsFor(CONTACT_FIELDS, auditValues(data, meta))

  const tags = [AUDIT_TAG]
  if (isGuaranteeIneligible(data.revenue)) tags.push(INELIGIBLE_TAG)

  return {
    // Full name in firstName, as lib/ghlIntegration.js does for this location ("Owner Contact").
    firstName: data.name,
    email: data.email,
    phone: formatPhoneNumber(data.phone),
    companyName: data.business,
    ...(data.website ? { website: data.website } : {}),
    source: AUDIT_SOURCE,
    tags,
    ...(customFields.length ? { customFields } : {}),
  }
}

// One readable record per request on the contact, so earlier requests survive later field updates.
export function buildAuditNote(data, meta) {
  const line = (label, value) => (value ? `${label}: ${value}` : null)
  return [
    `Website audit request — ${meta.submittedAt}`,
    line('Business', data.business),
    line('Website', data.website),
    line('Industry / service', data.industry),
    line('Average monthly revenue', data.revenue),
    isGuaranteeIneligible(data.revenue) ? 'Guarantee: ineligible (under $10,000/month), manual review' : null,
    line('Leads per month', data.leads),
    line('Main lead source', data.source),
    line('Monthly marketing budget', data.budget),
    line('Main growth goal', data.goal),
    line('Start', data.timeline),
    line('Package interest', data.plan),
    line('Notes', data.notes),
    line('Landing URL', meta.landingUrl),
    line('Referrer', meta.referrer),
    ...Object.entries(meta.utm).map(([key, value]) => line(key, value)),
    `Contact permission: ${data.contact_permission ? 'Yes' : 'No'} (${AUDIT_CONSENT_VERSION})`,
  ]
    .filter(Boolean)
    .join('\n')
}

/**
 * Create the contact; if HighLevel reports a duplicate (400 with meta.contactId), update that contact
 * instead and add the tags. On update, `source` is left alone (keeps original attribution) and tags
 * are added rather than replaced.
 */
export async function upsertAuditContact(contact) {
  const locationId = env('GHL_LOCATION_ID')
  try {
    const result = await ghl('POST', '/contacts/', { ...contact, locationId }, 'createContact')
    const id = result.contact?.id || result.id || result.contactId
    if (!id) throw Object.assign(new Error('HighLevel returned no contact id'), { step: 'createContact' })
    return { id, created: true }
  } catch (error) {
    const duplicateId =
      error instanceof GHLAPIError && error.status === 400 && error.response?.meta?.contactId
    if (!duplicateId) throw error
    const { tags, source: _keepOriginalSource, ...update } = contact
    await ghl('PUT', `/contacts/${encodeURIComponent(duplicateId)}`, update, 'updateContact')
    await ghl('POST', `/contacts/${encodeURIComponent(duplicateId)}/tags`, { tags }, 'addTags')
    return { id: duplicateId, created: false }
  }
}

/**
 * Open opportunity in the audit pipeline, with the answers in its custom fields. An existing one for
 * this contact counts as captured (its fields are left as they are; the note still records this request).
 */
export async function createAuditOpportunity(contactId, businessName, customFields = []) {
  const pipeline = auditPipeline()
  try {
    const result = await ghl(
      'POST',
      '/opportunities/',
      {
        name: `Website Audit - ${businessName}`,
        contactId,
        pipelineId: pipeline.pipelineId,
        pipelineStageId: pipeline.stageId,
        status: 'open',
        monetaryValue: 0,
        source: AUDIT_SOURCE,
        locationId: env('GHL_LOCATION_ID'),
        ...(customFields.length ? { customFields } : {}),
      },
      'createOpportunity'
    )
    return { id: result.opportunity?.id || result.id || null, existing: false }
  } catch (error) {
    const duplicate =
      error instanceof GHLAPIError && error.status === 400 && /duplicate/i.test(JSON.stringify(error.response || ''))
    if (duplicate) return { id: null, existing: true }
    throw error
  }
}

export async function addAuditNote(contactId, body) {
  await ghl('POST', `/contacts/${encodeURIComponent(contactId)}/notes`, { body }, 'addNote')
}
