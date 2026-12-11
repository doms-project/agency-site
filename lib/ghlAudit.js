/**
 * HighLevel capture for the free audit form (app/api/audit/route.js). Server only.
 *
 * Same API, headers, retry/timeout/rate-limit helpers and duplicate-contact handling as
 * lib/ghlIntegration.js (createContact / createOpportunity), but without its request/response
 * logging: nothing here logs personal data. Errors carry only the step and HTTP status.
 */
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

// Contact custom field keys (HighLevel → Settings → Custom Fields). Create them before going live.
export const AUDIT_FIELD_KEYS = {
  industry: 'audit_industry',
  revenue: 'audit_revenue_band',
  leads: 'audit_leads_per_month',
  source: 'audit_lead_source',
  budget: 'audit_marketing_budget',
  goal: 'audit_growth_goal',
  timeline: 'audit_start_timeline',
  plan: 'audit_plan_interest',
  notes: 'audit_notes',
  landingUrl: 'audit_landing_url',
  utm_source: 'audit_utm_source',
  utm_medium: 'audit_utm_medium',
  utm_campaign: 'audit_utm_campaign',
  utm_term: 'audit_utm_term',
  utm_content: 'audit_utm_content',
  referrer: 'audit_referrer',
  submittedAt: 'audit_submitted_at',
  contactPermission: 'audit_contact_permission',
  consentVersion: 'audit_consent_version',
}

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
  const values = {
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
    submittedAt: meta.submittedAt,
    contactPermission: data.contact_permission ? 'Yes' : '',
    consentVersion: data.contact_permission ? AUDIT_CONSENT_VERSION : '',
  }
  const customFields = Object.entries(AUDIT_FIELD_KEYS)
    .filter(([field]) => values[field])
    .map(([field, key]) => ({ key, field_value: values[field] }))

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
    customFields,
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

/** Open opportunity in the audit pipeline. An existing one for this contact counts as captured. */
export async function createAuditOpportunity(contactId, businessName) {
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
