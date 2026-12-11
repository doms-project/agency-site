import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import SharedNavbar from '@/components/SharedNavbar'
import SharedFooter from '@/components/SharedFooter'
import { countZeroScript } from '@/components/motion/countFromZero'
import { localSeoPage as copy } from '@/lib/siteCopy'
import {
  auditTiles,
  deliverables,
  demandRows,
  industryGroups,
  rankRows,
  roadmap,
} from '@/components/local-seo/localSeoData'
import styles from './local-seo.module.css'

// Server-rendered at day 90 (no layout shift); its JS is split into its own chunk.
const RankingTimelapse = dynamic(() => import('@/components/local-seo/RankingTimelapse'))

// V11 Local SEO page (prototype local-seo.html). The ranking map, lead panels and sample audit are
// example data; the map is the offline Cleveland schematic (no map tiles, no city tour).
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

export default function LocalSeoPage() {
  return (
    <div className={styles.page}>
      <SharedNavbar />
      <main className={styles.main}>
        {/* Before first paint: counters show their start value when motion is allowed. */}
        <script dangerouslySetInnerHTML={{ __html: countZeroScript }} />
        <div className={styles.wrap}>
          <div className={styles.eyebrow}>{copy.eyebrow}</div>
          <h1 className={styles.h1}>{copy.heading}</h1>
          <p>{copy.intro}</p>

          <RankingTimelapse note={copy.simulationNote} />

          <section className={styles.industries} aria-labelledby="industries-heading">
            <div className={styles.eyebrow}>{copy.industries.eyebrow}</div>
            <h2 id="industries-heading" className={styles.sectionHeading}>
              {copy.industries.heading}
            </h2>
            <p>{copy.industries.copy}</p>
            <div className={styles.industryColumns}>
              {industryGroups.map((group) => (
                <div key={group.title}>
                  <h3 className={styles.groupTitle}>{group.title}</h3>
                  <ul className={styles.industryList}>
                    {group.items.map(([name, detail]) => (
                      <li key={name} className={styles.industry}>
                        <span className={styles.arrow} aria-hidden="true">
                          ↗
                        </span>
                        <h4>{name}</h4>
                        <p>{detail}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.audit} id="seo-audit" aria-labelledby="audit-heading">
            <div className={styles.eyebrow}>{copy.audit.eyebrow}</div>
            <h2 id="audit-heading" className={styles.auditHeading}>
              {copy.audit.heading}
            </h2>
            <p>{copy.audit.copy}</p>

            <article className={styles.report} aria-label="Sample SEO audit, example figures">
              <div className={styles.auditBrand}>
                <Image
                  src="/images/local-seo/audit-logo.webp"
                  alt="YO Marketing Co. logo from supplied audit"
                  width={227}
                  height={54}
                />
                <span>Cleveland-area organic + Maps visibility</span>
                <span className={styles.pushRight}>Illustrative market scenarios / 01</span>
              </div>
              <h3 className={styles.reportTitle}>How your business can win more Cleveland remodeling searches</h3>
              <p className={styles.flush}>Where you rank today, who wins the search traffic, and what that demand could be worth.</p>

              <div className={styles.auditFour}>
                {auditTiles.map((tile) => (
                  <div key={tile.label} className={styles.auditTile} style={{ background: tile.bg }}>
                    <strong style={{ color: tile.color }}>{tile.value}</strong>
                    <b>{tile.label}</b>
                    <small>{tile.note}</small>
                  </div>
                ))}
              </div>

              <div className={styles.auditSplit}>
                <div className={styles.rankPanel}>
                  <div className={styles.reportKicker} style={{ color: '#d94c83' }}>
                    Cleveland-area SEO ranking
                  </div>
                  <h3>Who is winning the search traffic?</h3>
                  <p className={styles.rankNote}>
                    Modeled monthly gross revenue, not verified revenue. Competitor scenarios assume $200 per visit; current scenario
                    uses a lower assumed value of about $33 per visit. Neither is a forecast.
                  </p>
                  {rankRows.map((row) => (
                    <div key={row.num} className={`${styles.rankline} ${row.current ? styles.current : ''}`}>
                      <div className={styles.ranknum}>{row.num}</div>
                      <div>
                        <strong>{row.name}</strong>
                        <small>{row.meta}</small>
                      </div>
                      <div className={styles.rankbar} aria-hidden="true">
                        <i style={{ width: row.bar }} />
                      </div>
                      <div className={styles.money}>
                        <strong>{row.month}</strong>
                        <small>{row.year}</small>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div className={styles.demand}>
                    <div className={styles.reportKicker}>Addressable search demand · Cuyahoga County</div>
                    <h3>18,300 searches / mo</h3>
                    <p>
                      Illustrative demand across selected home improvement services; market scenarios are not measured search volumes.
                    </p>
                    {demandRows.map(([name, bar, value]) => (
                      <div key={name} className={styles.demandrow}>
                        <span>{name}</span>
                        <div className={styles.rankbar} aria-hidden="true">
                          <i style={{ width: bar }} />
                        </div>
                        <b>{value}</b>
                      </div>
                    ))}
                  </div>
                  <div className={styles.advalue}>
                    <div className={styles.reportKicker} style={{ color: '#159775' }}>
                      Google Ads equivalent
                    </div>
                    <strong>$72,554 / mo</strong>
                    <small>
                      Illustrative equivalent for 2,900 potential monthly clicks at an assumed average CPC of $25.0186 (about $25.02);
                      not actual ad spend.
                    </small>
                  </div>
                </div>
              </div>

              <div className={styles.gameplan}>
                <div aria-hidden="true" className={styles.down}>
                  ↓
                </div>
                <div className={styles.reportKicker}>Your next move</div>
                <h3>Your custom game plan to rank higher on Google</h3>
                <div className={styles.deliverables}>
                  {deliverables.map(([num, title, text]) => (
                    <div key={num}>
                      <span className={styles.stepIcon}>{num}</span>
                      <b>{title}</b>
                      <p>{text}</p>
                    </div>
                  ))}
                </div>
                <div className={styles.roadmap}>
                  {roadmap.map((step) => (
                    <span key={step}>{step}</span>
                  ))}
                </div>
              </div>

              <p className={styles.reportFoot}>{copy.audit.exampleNote}</p>
            </article>

            <div className={styles.auditCta}>
              {copy.audit.value && (
                <div>
                  <strong>{copy.audit.value}</strong>
                </div>
              )}
              <Link className={styles.ctaBtn} href={copy.audit.cta.href}>
                {copy.audit.cta.label} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
      <SharedFooter />
    </div>
  )
}
