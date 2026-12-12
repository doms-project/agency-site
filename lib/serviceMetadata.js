import { servicePages } from '@/lib/siteCopy'

const SITE_URL = 'https://www.yomarketingco.com'

// Metadata for a /services/<slug> page, used by its server layout.jsx.
export function serviceMetadata(slug) {
  const { title, description } = servicePages[slug]
  const url = `${SITE_URL}/services/${slug}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      // A page-level openGraph replaces the layout's, so repeat the image (resolves via metadataBase).
      images: [{ url: '/images/logo-hq.png', width: 1620, height: 1620, alt: 'Yo Marketing Logo' }],
    },
    twitter: { title, description },
  }
}
