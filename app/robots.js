const SITE_URL = 'https://www.yomarketingco.com'

// Built per deployment: only the production deployment may be crawled. Preview deployments
// (and local builds) disallow everything, so preview URLs never get indexed.
export default function robots() {
  if (process.env.VERCEL_ENV !== 'production') {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
