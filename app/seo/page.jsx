import dynamic from 'next/dynamic'
import Link from 'next/link'
import SharedNavbar from '@/components/SharedNavbar'
import SharedFooter from '@/components/SharedFooter'
import SeoFunnel from '@/components/seo/SeoFunnel'
import { countZeroScript } from '@/components/motion/countFromZero'
import { seoPage as copy } from '@/lib/siteCopy'
import styles from './seo.module.css'

// Below the fold: server-rendered (no layout shift) but its JS is split into its own chunk.
const ReceptionistStory = dynamic(() => import('@/components/seo/ReceptionistStory'))

// V11 SEO & lead generation page (prototype seo.html). All demo figures and activity are examples.
export const metadata = {
  title: copy.meta.title,
  description: copy.meta.description,
  alternates: { canonical: copy.meta.canonical },
  openGraph: {
    title: copy.meta.title,
    description: copy.meta.description,
    url: copy.meta.canonical,
    // A page-level openGraph replaces the layout's, so repeat the image (resolves via metadataBase).
    images: [{ url: '/images/logo-hq.png', width: 1620, height: 1620, alt: 'Yo Marketing Logo' }],
  },
  // Preview branch: keep out of search until V11 goes live.
  robots: { index: false, follow: false },
}

export default function SeoPage() {
  return (
    <div className={styles.page}>
      <SharedNavbar />
      <main className={styles.main}>
        {/* Before first paint: counters show their start value when motion is allowed. */}
        <script dangerouslySetInnerHTML={{ __html: countZeroScript }} />
        <section className={styles.wrap} aria-labelledby="seo-funnel-heading">
          <SeoFunnel copy={copy} />
        </section>

        <ReceptionistStory copy={copy.story} />

        <section className={styles.bridge} aria-labelledby="seo-bridge-heading">
          <h2 id="seo-bridge-heading">{copy.bridge.heading}</h2>
          <p>{copy.bridge.copy}</p>
          <Link className={styles.bridgeBtn} href={copy.bridge.cta.href}>
            {copy.bridge.cta.label} <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section className={styles.end} aria-labelledby="seo-end-heading">
          <h2 id="seo-end-heading">{copy.end.heading}</h2>
          <p>{copy.end.copy}</p>
          <Link className={styles.cta} href={copy.end.cta.href}>
            {copy.end.cta.label} <span aria-hidden="true">→</span>
          </Link>
          <br />
          <Link className={styles.secondary} href={copy.end.secondary.href}>
            {copy.end.secondary.label}
          </Link>
        </section>
      </main>
      <SharedFooter />
    </div>
  )
}
