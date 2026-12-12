// Helpers for logs that ship to Vercel: keep what explains a failure (error name, HTTP status,
// step, a short reason) and drop anything that could carry a visitor's personal data.
// Never log request bodies, contact/payload objects, response bodies, file names or URLs.

const EMAIL = /[^\s@"'<>(),;:]+@[^\s@"'<>(),;:]+\.[a-z]{2,}/gi
const PHONE_LIKE = /\+?\d[\d\s().-]{5,}\d/g // 7+ digits with separators: phone numbers and the like
const MAX = 200

export function redact(value) {
  return String(value ?? '')
    .replace(EMAIL, '[email]')
    .replace(PHONE_LIKE, '[number]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX)
}

// Short reason from an API error body (HighLevel puts it in `message`, sometimes an array).
// Only the reason is kept: `meta`, `contact` etc. can echo names and emails.
export function apiErrorReason(body) {
  let data = body
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      return '' // non-JSON body (HTML error page etc.): status alone says enough
    }
  }
  const msg = data?.message ?? data?.error ?? data?.msg ?? ''
  return redact(Array.isArray(msg) ? msg.join('; ') : typeof msg === 'string' ? msg : '')
}

// One-line, PII-free description of any thrown value, e.g. "GHLAPIError 400: Invalid phone".
export function errorSummary(error) {
  if (!error) return 'unknown error'
  const name = error.name || 'Error'
  const status = error.status ? ` ${error.status}` : ''
  const step = error.step ? ` [${error.step}]` : ''
  let message = String(error.message || (typeof error === 'string' ? error : ''))
  // JSON parse errors quote the input (e.g. a form body): drop quoted text.
  if (name === 'SyntaxError') message = message.replace(/"[^"]*"?/g, '"…"').replace(/'[^']{2,}'/g, "'…'")
  message = redact(message)
  return `${name}${status}${step}: ${message || 'no message'}`
}
