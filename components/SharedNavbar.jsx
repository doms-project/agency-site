'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import V11Logo from '@/components/V11Logo'
import { usePathname } from 'next/navigation'

// Single source of truth for the site navigation (V11).
export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'SEO & Lead Generation', href: '/seo' },
  { label: 'Local SEO', href: '/local-seo' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Results', href: '/#work' },
  { label: 'Contact', href: '/audit' },
]

export const NAV_CTA = { label: 'Get a free audit →', href: '/audit' }

// V11 palette
const BLUE = '#7cbde3'
const GOLD_UNDERLINE = 'linear-gradient(90deg, #b58a3a, #f0d489, #b58a3a)'

function isActive(pathname, href) {
  if (href.includes('#')) return false
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

// For "/#id" links while already on "/", scroll in place instead of navigating.
function scrollToHash(href, pathname) {
  const [path, hash] = href.split('#')
  if (!hash || (path || '/') !== pathname) return false
  const el = document.getElementById(hash)
  if (!el) return false
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  window.history.pushState(null, '', `#${hash}`)
  return true
}

function Brand({ onClick }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="YO Marketing Co home"
      className="relative block w-[115px] shrink-0 pb-[7px] lg:w-[145px]"
    >
      <V11Logo responsive priority />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[3px] rounded-full"
        style={{ background: GOLD_UNDERLINE }}
      />
    </Link>
  )
}

export default function SharedNavbar() {
  const pathname = usePathname() || '/'
  const [isOpen, setIsOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const drawerRef = useRef(null)

  const close = useCallback(() => setIsOpen(false), [])

  // Close the drawer on route change.
  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  // Drawer open: lock scroll, focus first link, keep Tab inside it, close on Escape.
  useEffect(() => {
    if (!isOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    drawerRef.current?.querySelector('a, button')?.focus()

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
        menuButtonRef.current?.focus()
        return
      }
      // Focus trap (the drawer is a modal dialog): Tab from the last item goes to the first,
      // Shift+Tab from the first goes to the last, and focus outside is pulled back in.
      if (e.key !== 'Tab' || !drawerRef.current) return
      const items = [...drawerRef.current.querySelectorAll('a[href], button:not([disabled])')]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const inside = drawerRef.current.contains(document.activeElement)
      if (e.shiftKey && (!inside || document.activeElement === first)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen])

  const handleLinkClick = (href) => (e) => {
    if (scrollToHash(href, pathname)) e.preventDefault()
    setIsOpen(false)
  }

  return (
    <>
      {/* Fixed, not sticky: globals.css sets overflow-x on <body>, which breaks position: sticky.
          The spacer reserves the header's height in the page flow. */}
      <div aria-hidden="true" className="h-[80px] shrink-0 lg:h-[96px]" />
      <header
        className="fixed inset-x-0 top-0 z-[9000] w-full border-b border-white/[0.13] bg-[#07090e] text-[#f5f7fa]"
        style={{ fontFamily: 'var(--font-dm-sans), DM Sans, Arial, sans-serif' }}
      >
        <div className="mx-auto flex h-[80px] max-w-[1440px] items-center justify-between gap-6 px-5 lg:h-[96px] lg:px-[max(4vw,20px)]">
          <Brand />

          {/* Desktop links */}
          <nav aria-label="Main navigation" className="hidden flex-1 items-center justify-center gap-[clamp(12px,1.6vw,26px)] lg:flex">
            {NAV_LINKS.map((link) => {
              const active = isActive(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={handleLinkClick(link.href)}
                  aria-current={active ? 'page' : undefined}
                  className={`whitespace-nowrap text-[13px] font-semibold uppercase tracking-[0.02em] transition-colors duration-200 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7cbde3] ${
                    active ? 'text-[#7cbde3]' : 'text-[#c3ccd6]'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href={NAV_CTA.href}
              className="hidden items-center justify-center whitespace-nowrap rounded-full px-[22px] py-[15px] text-[14px] font-bold uppercase text-[#07131d] transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:inline-flex"
              style={{ background: BLUE }}
            >
              {NAV_CTA.label}
            </Link>

            {/* Mobile menu button */}
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              aria-expanded={isOpen}
              aria-controls="site-mobile-drawer"
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white/90 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7cbde3] lg:hidden"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
                {isOpen ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {isOpen && (
        <div className="lg:hidden">
          <div
            className="fixed inset-0 z-[9500] bg-black/60 backdrop-blur-sm"
            onClick={close}
            aria-hidden="true"
          />
          <div
            id="site-mobile-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="fixed inset-y-0 right-0 z-[9501] flex w-full max-w-sm flex-col overflow-y-auto border-l border-white/[0.13] bg-[#07090e] text-[#f5f7fa] shadow-[0_0_60px_rgba(0,0,0,0.6)]"
            style={{ fontFamily: 'var(--font-dm-sans), DM Sans, Arial, sans-serif' }}
          >
            <div className="flex h-[80px] items-center justify-between border-b border-white/10 px-5">
              <Brand onClick={close} />
              <button
                type="button"
                onClick={() => {
                  close()
                  menuButtonRef.current?.focus()
                }}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white/90 hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7cbde3]"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Padding on a wrapper: globals.css forces padding-top: 0 !important on every <nav> */}
            <div className="px-4 py-6">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const active = isActive(pathname, link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={handleLinkClick(link.href)}
                    aria-current={active ? 'page' : undefined}
                    className={`rounded-xl px-4 py-3.5 text-[15px] font-semibold uppercase tracking-[0.02em] transition-colors hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7cbde3] ${
                      active ? 'text-[#7cbde3]' : 'text-[#c3ccd6]'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </nav>
            </div>

            <div className="mt-auto border-t border-white/10 px-5 pb-8 pt-5">
              <Link
                href={NAV_CTA.href}
                onClick={close}
                className="flex w-full items-center justify-center rounded-full px-6 py-4 text-[15px] font-bold uppercase text-[#07131d] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                style={{ background: BLUE }}
              >
                {NAV_CTA.label}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
