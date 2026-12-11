// Free Google audit form (/audit): fields, options and validation, shared by the page and
// app/api/audit/route.js so both sides apply the same rules. No secrets here: it ships to the browser.
import { plans, formatPrice } from './plans.js'

// Option text is the prototype's (audit.html), word for word; the text is also the submitted value.
export const revenueOptions = [
  'Pre-revenue / just starting',
  '$1–$9,999',
  '$10,000–$25,000', // exactly $10,000 is in the eligible range (DEVELOPER-NOTES §3)
  '$25,001–$50,000',
  '$50,001–$100,000',
  '$100,001–$250,000',
  'Over $250,000',
  'Prefer to discuss',
]
// Under $10,000/month: tagged "guarantee-ineligible" for manual review, never rejected.
export const revenueUnderThreshold = ['Pre-revenue / just starting', '$1–$9,999']

export const leadsOptions = ['0–10', '11–25', '26–50', '51–100', '101–250', '250+', 'Not sure']

export const sourceOptions = [
  'Google organic / Maps',
  'Google Ads',
  'Referrals / word of mouth',
  'Facebook / Instagram',
  'Other paid advertising',
  'Other / multiple sources',
  'Not sure',
]

export const budgetOptions = ['Under $500', '$500–$999', '$1,000–$2,249', '$2,250–$4,999', '$5,000+', 'Not sure']

export const goalOptions = [
  'Rank higher on Google',
  'Generate more leads',
  'Book more appointments',
  'Improve call answering',
  'Improve website conversions',
  'All of the above',
]

export const timelineOptions = ['As soon as possible', 'Within 30 days', 'Within 90 days', 'Just exploring']

// "Essentials — $285/mo", built from lib/plans.js so prices stay in one place.
export const planLabel = (plan) => `${plan.name} — ${formatPrice(plan.monthly)}/mo`
export const planOptions = [...plans.map(planLabel), 'Not sure yet']
// ?plan=essentials|growth|dominate → option text; anything else → no preselection.
export const planFromQuery = (value) => {
  const plan = plans.find((p) => p.key === String(value || '').trim().toLowerCase())
  return plan ? planLabel(plan) : ''
}

// Bump when the consent sentence in lib/siteCopy.js (auditPage.consent) changes.
export const AUDIT_CONSENT_VERSION = 'audit-contact-v1-2026-12'

// The honeypot input's name. Real visitors never see it; anything typed into it marks a bot.
export const HONEYPOT_FIELD = 'extra_info'

export const LIMITS = {
  name: [2, 100],
  email: [6, 254],
  phone: [10, 30],
  business: [2, 150],
  website: [0, 300],
  industry: [2, 100],
  notes: [0, 2000],
}

const SELECTS = {
  revenue: revenueOptions,
  leads: leadsOptions,
  source: sourceOptions,
  budget: budgetOptions,
  goal: goalOptions,
  timeline: timelineOptions,
}

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/
const PHONE_CHARS_RE = /^\+?[\d\s().-]+$/

// Field order for focusing the first error.
export const FIELD_ORDER = [
  'name', 'email', 'phone', 'business', 'website', 'industry',
  'revenue', 'leads', 'source', 'budget', 'goal', 'timeline', 'plan', 'notes', 'contact_permission',
]

const clean = (value) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '')

// "example.com" or "https://example.com/page" → "https://example.com/page"; null if not a web address.
export function normalizeWebsite(value) {
  if (!value) return ''
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
    if (!/^https?:$/.test(url.protocol) || !url.hostname.includes('.') || url.username || url.password) return null
    return url.href.replace(/\/$/, '')
  } catch {
    return null
  }
}

/**
 * Validates raw form values (strings, checkbox as boolean or "on").
 * Returns { errors: { field: message }, data: cleaned values }. Empty errors = valid.
 */
export function validateAudit(raw = {}) {
  const errors = {}
  const data = {}
  const text = (field, label, required) => {
    const value = field === 'notes' ? (typeof raw.notes === 'string' ? raw.notes.trim() : '') : clean(raw[field])
    const [min, max] = LIMITS[field]
    if (!value) {
      if (required) errors[field] = `Enter your ${label}.`
    } else if (value.length > max) {
      errors[field] = `Keep this under ${max} characters.`
    } else if (value.length < min) {
      errors[field] = `Enter your ${label}.`
    }
    data[field] = value
  }

  text('name', 'full name', true)
  text('email', 'business email', true)
  if (!errors.email && !EMAIL_RE.test(data.email)) errors.email = 'Enter a valid email address, like john@company.com.'

  text('phone', 'phone number', true)
  if (!errors.phone) {
    const digits = data.phone.replace(/\D/g, '')
    if (!PHONE_CHARS_RE.test(data.phone) || digits.length < 10 || digits.length > 15) {
      errors.phone = 'Enter a valid phone number, like (330) 555-0199.'
    }
  }

  text('business', 'business name', true)
  text('website', 'website', false)
  if (!errors.website && data.website) {
    const website = normalizeWebsite(data.website)
    if (website === null) errors.website = 'Enter a valid web address, like https://example.com, or leave it blank.'
    else data.website = website
  }
  text('industry', 'industry or service', true)

  for (const [field, options] of Object.entries(SELECTS)) {
    const value = typeof raw[field] === 'string' ? raw[field] : ''
    if (!options.includes(value)) errors[field] = 'Select an option.'
    data[field] = value
  }
  const plan = typeof raw.plan === 'string' ? raw.plan : ''
  if (plan && !planOptions.includes(plan)) errors.plan = 'Select an option.'
  data.plan = plan

  text('notes', 'notes', false)

  data.contact_permission = raw.contact_permission === true || raw.contact_permission === 'on'
  if (!data.contact_permission) errors.contact_permission = 'Check this box so we can contact you about your audit.'

  return { errors, data }
}
