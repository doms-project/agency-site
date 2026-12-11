import Image from 'next/image'
import Link from 'next/link'

// Site footer (V11 links). Based on sections/footerSectionHtml.js.
const EXPLORE_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'SEO & Lead Generation', href: '/seo' },
  { label: 'Local SEO', href: '/local-seo' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Results', href: '/#work' },
  { label: 'Free audit', href: '/audit' },
]

// V11 also lists "Guarantee"; add it here once a /guarantee page exists.
const LEGAL_LINKS = [
  { label: 'Terms of Service', href: '/terms-of-service' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Refund Policy', href: '/refund-policy' },
]

const EMAIL = 'Yomarketingco@gmail.com'
const PHONE_DISPLAY = '+1 (330) 557-9354'
const PHONE_HREF = 'tel:+13305579354'
const ADDRESS = ['4954 Mahoning Ave,', 'Austintown, OH 44515']

const linkClass =
  'text-[#c3ccd6] transition-colors duration-200 hover:text-[#9bd0f0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7cbde3]'

function ColumnHeading({ children }) {
  return (
    <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/80">{children}</h2>
  )
}

function MailIcon() {
  return (
    <svg className="h-3.5 w-3.5 shrink-0 text-[#7cbde3]" fill="currentColor" viewBox="0 0 512 512" aria-hidden="true">
      <path d="M502.3 190.8c3.9-3.1 9.7-.2 9.7 4.7V400c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V195.6c0-5 5.7-7.8 9.7-4.7 22.4 17.4 52.1 39.5 154.1 113.6 21.1 15.4 56.7 47.8 92.2 47.6 35.7.3 72-32.8 92.3-47.6 102-74.1 131.6-96.3 154-113.7zM256 320c23.2.4 56.6-29.2 73.4-41.4 132.7-96.3 142.8-104.7 173.4-128.7 5.8-4.5 9.2-11.5 9.2-18.9v-19c0-26.5-21.5-48-48-48H48C21.5 64 0 85.5 0 112v19c0 7.4 3.4 14.3 9.2 18.9 30.6 23.9 40.7 32.4 173.4 128.7 16.8 12.2 50.2 41.8 73.4 41.4z" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg className="h-3.5 w-3.5 shrink-0 text-[#7cbde3]" fill="currentColor" viewBox="0 0 512 512" aria-hidden="true">
      <path d="M493.4 24.6l-104-24c-11.3-2.6-22.9 3.3-27.5 13.9l-48 112c-4.2 9.8-1.4 21.3 6.9 28l60.6 49.6c-36 76.7-98.9 140.5-177.2 177.2l-49.6-60.6c-6.8-8.3-18.2-11.1-28-6.9l-112 48C3.9 366.5-2 378.1.6 389.4l24 104C27.1 504.2 36.7 512 48 512c256.1 0 464-207.5 464-464 0-11.2-7.7-20.9-18.6-23.4z" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7cbde3]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
    </svg>
  )
}

export default function SharedFooter() {
  const year = new Date().getFullYear()

  return (
    <footer
      className="w-full border-t border-white/10 bg-[#06080c] px-5 py-10 text-sm md:px-8"
      style={{ fontFamily: 'var(--font-dm-sans), DM Sans, Arial, sans-serif' }}
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-8 text-center sm:grid-cols-2 sm:text-left md:grid-cols-12 md:gap-6">
          {/* Brand */}
          <div className="flex flex-col items-center sm:col-span-2 sm:items-start md:col-span-4">
            <Link href="/" aria-label="YO Marketing Co home" className="relative mb-3 inline-block w-[115px] pb-[6px]">
              <Image src="/images/logo-v11.png" alt="YO Marketing Co" width={950} height={550} sizes="115px" className="block h-auto w-full" />
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[3px] rounded-full"
                style={{ background: 'linear-gradient(90deg, #b58a3a, #f0d489, #b58a3a)' }}
              />
            </Link>
            <p className="mb-1.5 font-medium tracking-wide text-white/80">Empowering Business</p>
            <p className="max-w-xs text-xs leading-relaxed text-white/50">
              Expert website design, Google Business Profile optimization, local SEO, and targeted lead generation solutions.
            </p>
          </div>

          {/* Explore */}
          <nav aria-label="Footer" className="md:col-span-3">
            <ColumnHeading>Explore</ColumnHeading>
            <ul className="flex flex-col gap-2">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="md:col-span-3">
            <ColumnHeading>Contact</ColumnHeading>
            <ul className="flex flex-col items-center gap-2 sm:items-start">
              <li>
                <a href={`mailto:${EMAIL}`} className={`inline-flex items-center gap-2 break-all ${linkClass}`}>
                  <MailIcon />
                  {EMAIL}
                </a>
              </li>
              <li>
                <a href={PHONE_HREF} className={`inline-flex items-center gap-2 ${linkClass}`}>
                  <PhoneIcon />
                  {PHONE_DISPLAY}
                </a>
              </li>
              <li className="inline-flex items-start gap-2 text-white/60">
                <PinIcon />
                <span className="text-left">
                  {ADDRESS[0]}
                  <br />
                  {ADDRESS[1]}
                </span>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="md:col-span-2">
            <ColumnHeading>Legal</ColumnHeading>
            <ul className="flex flex-col gap-2">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-1 border-t border-white/10 pt-6 text-center text-xs text-[#9aa9b8] md:text-left">
          <p>Serving Youngstown, Boardman, Canfield, Cleveland, and surrounding Northeast Ohio communities.</p>
          <p>© Copyright {year}. Yo Marketing Company. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  )
}
