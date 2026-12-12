const SITE_URL = 'https://www.yomarketingco.com'

// Indexable pages only. Left out on purpose:
// - noindex for now (V11 preview): /pricing, /audit, /seo, /local-seo. Add them when they go live.
// - private or after-form pages: /admin, /api, /thank-you, /reviews/*.
const PAGES = [
  { path: '/', priority: 1 },
  { path: '/services/seo-services', priority: 0.8 },
  { path: '/services/google-business-profile', priority: 0.8 },
  { path: '/services/lead-generation', priority: 0.8 },
  { path: '/services/website-design', priority: 0.8 },
  { path: '/privacy-policy', priority: 0.3 },
  { path: '/refund-policy', priority: 0.3 },
  { path: '/terms-of-service', priority: 0.3 },
]

export default function sitemap() {
  return PAGES.map(({ path, priority }) => ({
    url: `${SITE_URL}${path === '/' ? '' : path}`,
    changeFrequency: 'monthly',
    priority,
  }))
}
