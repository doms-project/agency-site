'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { caseStudies } from '@/lib/siteCopy'
import { cardImageSizes } from './successStoriesImageSizes'

// Card data with glassmorphism design - Real Estate Business
const portfolioCards = [
  /*
  {
    id: 10,
    title: 'Silent Warriors Foundation',
    backgroundImage: '/uploads/silentwarrior%20background%20.png',
    logo: '/uploads/silentwarrior%20logo.png',
    description:
      'Nonprofit supporting veterans through reintegration programs, mental wellness initiatives, and long-term legacy giving solutions.',
    stats: [
      { label: 'Branded Search Visibility', value: '+340%' },
      { label: 'Veterans Helped', value: '100+' },
      { label: 'Mission Reach Online', value: '50K+' },
    ],
    link: 'https://silentwarriors.com/home',
    design: {
      brightness: 1.1,
      contrast: 1.25,
      overlay: { from: '40', via: '55', to: '82' },
      logoSize: 'h-24 sm:h-28 md:h-36 lg:h-44',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-12 sm:-mt-16 md:-mt-20',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
    },
  },
  */
  {
    id: 1,
    title: 'Mahoning Home Buyers',
    badge: '/uploads/business_tripled_transparent.webp',
    backgroundImage: '/images/johnson.webp',
    logo: '/images/chatgpt-logo.webp',
    description: 'Transforming real estate businesses with cutting-edge digital strategies and proven growth systems.',
    stats: [
      { label: 'Leads Generated', value: '250+' },
      { label: 'Properties Sold', value: '150+' },
      { label: 'Revenue Growth', value: '300%' },
    ],
    link: 'https://mahoninghomebuyer.com/',
    design: {
      brightness: 1.2,
      contrast: 1.3,
      overlay: { from: '40', via: '50', to: '75' },
      logoSize: 'h-24 sm:h-28 md:h-36 lg:h-44',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-12 sm:-mt-16 md:-mt-20',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
    },
  },
  {
    id: 2,
    title: 'Choppin Throttles',
    badge: '/uploads/business_tripled_transparent.webp',
    backgroundImage: '/images/instasave.website_476927403_18482611003022000_5756383078473439164_n.jpg',
    logo: '/images/Black White Modern Grunge Typographic Brand Logo (Website) (1).png',
    description: 'Dirt bike stunter showing the world via social media sponsoring to companies related to his stunt.',
    stats: [
      { label: 'Monthly Views', value: '20M+' },
      { label: 'Sponsor Campaigns', value: '20+' },
      { label: 'Social Growth', value: '250%' },
    ],
    link: 'https://choppinthrottles.com/',
    design: {
      brightness: 1.5,
      contrast: 1.4,
      overlay: { from: '30', via: '40', to: '65' },
      logoSize: 'h-24 sm:h-28 md:h-36 lg:h-44',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-12 sm:-mt-16 md:-mt-20',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
    },
  },
  {
    id: 20,
    title: 'GTS Roadside',
    badge: '/uploads/business_doubled_transparent.webp',
    backgroundImage: '/uploads/GTS image.png',
    logo: '/uploads/gts-logo.png',
    description:
      'A professional roadside assistance company serving drivers across the region. We built their website, ranked them on Google, and built out their lead system — putting them in front of drivers who need help fast.',
    stats: [
      { label: 'Inbound Calls', value: '70+' },
      { label: 'Google Ranking', value: 'Top 3' },
      { label: 'Reach Growth', value: '4x' },
    ],
    link: 'https://gtsroadside.com/',
    design: {
      brightness: 1.2,
      contrast: 1.3,
      overlay: { from: '40', via: '55', to: '80' },
      logoSize: 'h-24 sm:h-28 md:h-36 lg:h-44',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-12 sm:-mt-16 md:-mt-20',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
    },
  },
  {
    id: 21,
    title: 'Helical Foundation Repair',
    badge: '/uploads/business_doubled_transparent.webp',
    backgroundImage: '/uploads/6a344ee5162c3e3e341232e2.jpg',
    logo: '/uploads/6a43d8c64c02d14b8da1ff81.webp',
    description:
      'A foundation repair specialist serving homeowners across Ohio. We built their website from scratch, ranked them on Google, and built out a lead system — turning searches into booked jobs every week.',
    stats: [
      { label: 'Inbound Leads/Mo', value: '40+' },
      { label: 'Google Ranking', value: 'Top 3' },
      { label: 'Site Built & Ranked', value: '30 Days' },
    ],
    link: 'https://helicalfoundationrepair.com/',
    design: {
      brightness: 1.15,
      contrast: 1.3,
      overlay: { from: '40', via: '58', to: '82' },
      logoSize: 'h-20 sm:h-24 md:h-28 lg:h-36',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-10 sm:-mt-14 md:-mt-18',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
    },
  },
  {
    id: 22,
    title: 'Ohio Inspired Electric LLC',
    backgroundImage: '/uploads/6a39748618f53fe5a68e2deb.jpg',
    logo: '/uploads/6a347098de4900e889a65a16.png',
    description:
      'A trusted Ohio-based electrical contractor serving residential and commercial clients. We built their website, set up their Google Business Profile, and ranked them locally — turning online searches into booked electrical jobs.',
    stats: [
      { label: 'Inbound Leads/Mo', value: '35+' },
      { label: 'Google Ranking', value: 'Top 3' },
      { label: 'Site Built & Live', value: '30 Days' },
    ],
    link: 'https://ohioinspiredelectric.com/',
    design: {
      brightness: 1.2,
      contrast: 1.3,
      overlay: { from: '40', via: '58', to: '82' },
      logoSize: 'h-24 sm:h-28 md:h-36 lg:h-44',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-12 sm:-mt-16 md:-mt-20',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
    },
  },
  {
    id: 7,
    title: 'Cleveland Home Buyers',
    badge: '/uploads/business_doubled_transparent.webp',
    backgroundImage: '/uploads/cle%20home%20background.jpg',
    logo: '/uploads/cle%20home%20logo2.png',
    description:
      'Fast and reliable cash home buying service helping homeowners sell without repairs or agent fees.',
    stats: [
      { label: 'Page 1 local keywords', value: '12+' },
      { label: 'Organic search views', value: 'Top 3' },
      { label: 'Leads from search', value: '85%+' },
    ],
    link: 'https://clehomebuyers.com/home-279646',
    design: {
      brightness: 1.15,
      contrast: 1.25,
      overlay: { from: '42', via: '52', to: '78' },
      logoSize: 'h-24 sm:h-28 md:h-36 lg:h-44',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-12 sm:-mt-16 md:-mt-20',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
    },
  },
  {
    id: 14,
    title: 'Luxe Auto Rental',
    badge: '/uploads/business_tripled_transparent.webp',
    backgroundImage: '/uploads/luxe%20rental%20background.png',
    logo: '/uploads/logo.webp',
    description:
      'A locally owned car rental shop in Cleveland, OH offering flat $50/day rates with no hidden fees or counter lines. We built their website and ranked them on Google — putting them in front of Cleveland locals searching for affordable car rentals every day.',
    stats: [
      { label: 'Lead Growth', value: '4x in 60 Days' },
      { label: 'Google Ranking', value: 'Top in Cleveland' },
      { label: 'Site Built & Ranked', value: '30 Days' },
    ],
    link: 'https://luxeautorental.com/home',
    design: {
      brightness: 1.15,
      contrast: 1.25,
      overlay: { from: '40', via: '55', to: '82' },
      logoSize: 'h-24 sm:h-28 md:h-36 lg:h-44',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-12 sm:-mt-16 md:-mt-20',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
      statsValueSize: 'text-base sm:text-lg md:text-xl',
      statsLabelSize: 'text-xs sm:text-sm',
    },
  },
  {
    id: 3,
    title: 'Rent a Scooter Tulum',
    badge: '/uploads/business_tripled_transparent.webp',
    backgroundImage: null,
    logo: '/images/Logo Rent a scooter tulum.png',
    description: 'Rental business running on our CRM with website, automation, and wider business expansion.',
    stats: [
      { label: 'Monthly Revenue Added', value: '+$25,000' },
      { label: 'Organic Leads / Month', value: '100+' },
      { label: 'Automation Rate', value: '95%' },
    ],
    link: 'https://rentscootertulum.com/',
    design: {
      brightness: 1.3,
      contrast: 1.3,
      overlay: { from: '35', via: '45', to: '70' },
      logoSize: 'h-24 sm:h-28 md:h-36 lg:h-44',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-12 sm:-mt-16 md:-mt-20',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
      cardColor: '#E6E6E6',
    },
  },
  {
    id: 12,
    title: 'Astra Home Buyer',
    backgroundImage: '/uploads/astra%20home%20background.jpg',
    logo: '/uploads/astra%20home%20logo.png',
    description:
      'A California cash home buying company serving 10 markets from San Diego to Sacramento. We built their website and ranked them on Google — connecting motivated sellers to fast, no-hassle cash offers across the state.',
    stats: [
      { label: 'Keyword Ranked', value: 'San Diego Home Buyer' },
      { label: 'Markets Ranked', value: '10 in CA' },
      { label: 'Offer Turnaround', value: '24 Hours' },
    ],
    link: 'https://astrahomebuyer.com/home',
    design: {
      brightness: 1.15,
      contrast: 1.25,
      overlay: { from: '40', via: '55', to: '82' },
      logoSize: 'h-24 sm:h-28 md:h-36 lg:h-44',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-12 sm:-mt-16 md:-mt-20',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
      statsValueSize: 'text-base sm:text-lg md:text-xl',
      statsLabelSize: 'text-xs sm:text-sm',
    },
  },
  {
    id: 8,
    title: 'Flow Renovations',
    badge: '/uploads/business_doubled_transparent.webp',
    backgroundImage: '/uploads/flow%20reno%20abck.png',
    logo: '/uploads/flow%20reno%20logo2.png',
    description:
      'Modern home renovation company specializing in kitchens, bathrooms, flooring, and full custom interior transformations with clean modern craftsmanship.',
    stats: [
      { label: 'Google Search Ranking', value: 'Top 3' },
      { label: 'Organic Traffic Growth', value: '180%' },
      { label: 'Local Reach Increase', value: '4x' },
    ],
    link: 'https://flowrenovations.com/',
    design: {
      brightness: 1.2,
      contrast: 1.3,
      overlay: { from: '38', via: '52', to: '80' },
      logoSize: 'h-24 sm:h-28 md:h-36 lg:h-44',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-12 sm:-mt-16 md:-mt-20',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
    },
  },
  {
    id: 9,
    title: 'Port City Home Buyers',
    backgroundImage: '/uploads/port%20city%20home%20buyer%20back.jpeg',
    logo: '/uploads/portcity%20home%20buyer%20logo.png',
    description:
      'Real estate investment company helping homeowners sell fast with fair cash offers, no repairs, no commissions, and flexible closing timelines.',
    stats: [
      { label: 'Site Built & Launched', value: '3 Days' },
      { label: 'GMB Setup From Scratch', value: '2 Weeks' },
      { label: 'Seller Inquiry Rate', value: '+220%' },
    ],
    link: 'https://portcityhomebuyers.com/home',
    design: {
      brightness: 1.15,
      contrast: 1.3,
      overlay: { from: '35', via: '50', to: '80' },
      logoSize: 'h-24 sm:h-28 md:h-36 lg:h-44',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-12 sm:-mt-16 md:-mt-20',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
    },
  },
  {
    id: 11,
    title: 'Opportunities of Harvest Power Washing',
    backgroundImage: '/uploads/opportunity%20harvesting%20.jpg',
    logo: '/uploads/opportunity%20harvest%20logo.png',
    description:
      'A Dallas-Fort Worth power washing company serving residential and commercial clients across 8+ DFW cities. We built their website from the ground up and ranked them on Google — turning their online presence into a lead-generating machine.',
    stats: [
      { label: 'Google Ranking', value: 'Top in DFW' },
      { label: 'Monthly Traffic', value: '+300%' },
      { label: 'Quote Requests', value: '500+' },
    ],
    link: 'https://opportunitiesofharvestpowerwashing.com/home',
    design: {
      brightness: 1.15,
      contrast: 1.25,
      overlay: { from: '40', via: '55', to: '82' },
      logoSize: 'h-24 sm:h-28 md:h-36 lg:h-44',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-12 sm:-mt-16 md:-mt-20',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
    },
  },
  {
    id: 13,
    title: 'Justin Vegas Realtor',
    backgroundImage: '/uploads/justin%20vegas%20background.png',
    logo: '/uploads/justin%20vegas%20logo.png',
    description:
      'A top-rated Las Vegas & Henderson REALTOR® with Berkshire Hathaway HomeServices Nevada Properties, specializing in buyers, sellers, and out-of-state relocators. We built his website and ranked them on Google — putting him in front of home buyers searching Northwest Las Vegas every day.',
    stats: [
      { label: 'Homes Closed', value: '57+' },
      { label: 'Google Ranking', value: 'Top Agent in Vegas' },
      { label: 'Site Built & Ranked', value: '30 Days' },
    ],
    link: 'https://justinvegasrealtor.com/home',
    design: {
      brightness: 1.15,
      contrast: 1.25,
      overlay: { from: '40', via: '55', to: '82' },
      logoSize: 'h-24 sm:h-28 md:h-36 lg:h-44',
      logoPosition: 'center',
      padding: 'p-6 sm:p-8 md:p-10',
      logoPadding: 'pt-2 sm:pt-3 md:pt-4',
      statsMargin: '-mt-12 sm:-mt-16 md:-mt-20',
      statsLayout: 'grid',
      statsWidth: 'w-full max-w-full',
      statsValueSize: 'text-base sm:text-lg md:text-xl',
      statsLabelSize: 'text-xs sm:text-sm',
    },
  },
]

// Duplicate cards for seamless infinite loop - reduced for performance
const duplicatedCards = [...portfolioCards, ...portfolioCards]

const LOOP_MS_DESKTOP = 100000 // same speeds as before
const LOOP_MS_MOBILE = 70000
const STEP_MS = 450

// The desktop 3D tilt, by distance from the container centre (d: -1 left edge, 0 centre, 1 right edge).
function tiltAt(d) {
  const a = Math.abs(d)
  return {
    transform: `perspective(1000px) rotateY(${-d * 10}deg) translateY(${10 - a * 10}px) scale(${1.03 - a * 0.06})`,
    opacity: Math.max(0.8, 1 - a * 0.2),
  }
}

// Keyframes for one card over one loop. Its centre moves linearly from x0 to x0 - loop, and every tilt
// value is linear in d between d = 1, 0 and -1, so keyframes there make the interpolation exact.
function tiltKeyframes(x0, centre, half, loop) {
  const offsets = new Set([0, 1])
  for (const k of [1, 0, -1]) {
    const f = (x0 - centre - k * half) / loop
    if (f > 0 && f < 1) offsets.add(f)
  }
  return [...offsets]
    .sort((a, b) => a - b)
    .map((f) => ({ offset: f, ...tiltAt((x0 - loop * f - centre) / half) }))
}

// Card widths per breakpoint (w-[240px] sm:w-[280px] md:w-[320px] lg:w-[400px]).
const CARD_SIZES = '(min-width: 1024px) 400px, (min-width: 768px) 320px, (min-width: 640px) 280px, 240px'
const dims = (src) => cardImageSizes[src] || [800, 800]

export default function SuccessStoriesCarousel() {
  const containerRef = useRef(null)
  const carouselRef = useRef(null)
  const cardsRef = useRef([])
  const controllerRef = useRef(null)
  const [isMobile, setIsMobile] = useState(false)
  // The visitor's Pause/Play choice. Starts paused with reduced motion (Play still works).
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)

  // Use fewer card duplicates on mobile for better performance
  // Keep 2 sets for smooth infinite loop
  const cardsToRender = isMobile
    ? [...portfolioCards, ...portfolioCards] // 2 sets on mobile (10 cards) for smooth loop
    : duplicatedCards // 2 sets on desktop (10 cards total) - reduced from 3 for performance

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    // Throttle resize listener for better performance
    let resizeTimer
    const handleResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(checkMobile, 150)
    }
    window.addEventListener('resize', handleResize, { passive: true })
    return () => {
      window.removeEventListener('resize', handleResize)
      clearTimeout(resizeTimer)
    }
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true)
  }, [])

  useEffect(() => {
    pausedRef.current = paused
    controllerRef.current?.apply()
  }, [paused])

  // Auto-scroll, 3D tilt, pausing and stepping, all on one Web Animations timeline:
  // - the track moves with a single translate3d animation (compositor thread, no per-frame JS);
  // - on desktop each card's tilt is its own animation over the same loop, with keyframes computed once
  //   from the card's position, so the look matches the old per-frame tilt without reading layout;
  // - every control (pause sources, Prev/Next, swipe) acts on that shared timeline.
  useEffect(() => {
    const container = containerRef.current
    const track = carouselRef.current
    if (!container || !track || !track.animate) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hold = { offscreen: false, hover: false, focus: false, dragging: false, stepping: false }
    let anims = []
    let loop = 1 // px the track moves per loop (one set of cards)
    let duration = 1
    let stepRaf = 0

    const time = () => anims[0]?.currentTime ?? 0
    const seek = (t) => {
      const wrapped = ((t % duration) + duration) % duration // whole loops look identical
      anims.forEach((a) => {
        a.currentTime = wrapped
      })
    }
    // One source of truth for pausing.
    const apply = () => {
      const pause = pausedRef.current || hold.offscreen || hold.hover || hold.focus || hold.dragging || hold.stepping
      anims.forEach((a) => (pause ? a.pause() : a.play()))
    }

    const build = () => {
      const keep = anims.length ? time() / duration : 0
      anims.forEach((a) => a.cancel())
      anims = []
      const items = [...track.children]
      const half = items.length / 2
      if (!half) return
      loop = items[half].offsetLeft - items[0].offsetLeft
      if (!(loop > 0)) return
      const mobile = window.innerWidth < 768 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      duration = mobile ? LOOP_MS_MOBILE : LOOP_MS_DESKTOP
      const timing = { duration, iterations: Infinity, easing: 'linear' }
      anims.push(track.animate([{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${-loop}px,0,0)` }], timing))
      if (!mobile) {
        // Distance from the container centre, in half-widths: -1 left edge, 0 centre, 1 right edge.
        const box = container.getBoundingClientRect()
        const trackLeft = track.getBoundingClientRect().left - box.left
        const centre = box.width / 2
        items.forEach((item, i) => {
          const card = cardsRef.current[i]
          if (!card) return
          const x0 = trackLeft + item.offsetLeft + item.offsetWidth / 2
          anims.push(card.animate(tiltKeyframes(x0, centre, box.width / 2, loop), timing))
        })
      }
      seek(keep * duration)
      apply()
    }

    const step = (dir) => {
      if (hold.stepping || !anims.length) return // ignore clicks during a step
      const items = track.children
      const stride = items[1].offsetLeft - items[0].offsetLeft
      const delta = dir * (stride / loop) * duration
      pausedRef.current = true
      setPaused(true) // stepping pauses auto-scroll, like V11
      const from = time()
      if (reducedMotion) {
        seek(from + delta)
        apply()
        return
      }
      hold.stepping = true
      apply()
      const t0 = performance.now()
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / STEP_MS)
        seek(from + delta * (1 - Math.pow(1 - p, 3)))
        if (p < 1) {
          stepRaf = requestAnimationFrame(tick)
        } else {
          hold.stepping = false
          apply()
        }
      }
      stepRaf = requestAnimationFrame(tick)
    }

    controllerRef.current = { apply, step }
    build()

    // Offscreen.
    const io = new IntersectionObserver(
      (entries) => {
        hold.offscreen = !entries[entries.length - 1].isIntersecting
        apply()
      },
      { threshold: 0.1 }
    )
    io.observe(container)

    // Hover (mouse only, so a tap can't leave it stuck) and keyboard focus.
    const onPointerEnter = (e) => {
      if (e.pointerType !== 'mouse') return
      hold.hover = true
      apply()
    }
    const onPointerLeave = () => {
      if (!hold.hover) return
      hold.hover = false
      apply()
    }
    const onFocusIn = (e) => {
      hold.focus = e.target.matches?.(':focus-visible') ?? false
      apply()
    }
    const onFocusOut = (e) => {
      if (container.contains(e.relatedTarget)) return
      hold.focus = false
      apply()
    }

    // Swipe: seek the same timeline (no second transform on the track).
    let drag = null
    const onTouchStart = (e) => {
      const t = e.touches[0]
      drag = { x: t.clientX, y: t.clientY, time: time(), swipe: null }
      hold.dragging = true
      apply()
    }
    const onTouchMove = (e) => {
      if (!drag) return
      const t = e.touches[0]
      const dx = t.clientX - drag.x
      const dy = t.clientY - drag.y
      if (drag.swipe === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) drag.swipe = Math.abs(dx) > Math.abs(dy)
      if (!drag.swipe) return
      e.preventDefault() // horizontal swipe: don't scroll the page
      seek(drag.time - (dx / loop) * duration)
    }
    const onTouchEnd = () => {
      drag = null
      hold.dragging = false
      apply()
    }

    let resizeTimer
    const onResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(build, 200) // card widths change at breakpoints
    }

    container.addEventListener('pointerenter', onPointerEnter)
    container.addEventListener('pointerleave', onPointerLeave)
    container.addEventListener('focusin', onFocusIn)
    container.addEventListener('focusout', onFocusOut)
    track.addEventListener('touchstart', onTouchStart, { passive: true })
    track.addEventListener('touchmove', onTouchMove, { passive: false })
    track.addEventListener('touchend', onTouchEnd, { passive: true })
    track.addEventListener('touchcancel', onTouchEnd, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      cancelAnimationFrame(stepRaf)
      clearTimeout(resizeTimer)
      io.disconnect()
      container.removeEventListener('pointerenter', onPointerEnter)
      container.removeEventListener('pointerleave', onPointerLeave)
      container.removeEventListener('focusin', onFocusIn)
      container.removeEventListener('focusout', onFocusOut)
      track.removeEventListener('touchstart', onTouchStart)
      track.removeEventListener('touchmove', onTouchMove)
      track.removeEventListener('touchend', onTouchEnd)
      track.removeEventListener('touchcancel', onTouchEnd)
      window.removeEventListener('resize', onResize)
      anims.forEach((a) => a.cancel())
      controllerRef.current = null
    }
  }, [])

  // Prev / Next: move the shared timeline by one card.
  const stepCards = (dir) => controllerRef.current?.step(dir)

  const controlClass =
    'min-w-[64px] rounded-[7px] border border-white/15 bg-[#101d28] px-3 py-1.5 text-sm text-[#b9dbef] transition-colors hover:border-[#7cbde3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e7c36d]'

  return (
    <section
      className="section-padding bg-gradient-to-b from-[#0a0a0a] via-[#10151a] to-[#181c22] overflow-hidden relative"
      id="portfolio"
      style={{
        scrollMarginTop: '120px',
      }}
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* V11 "Our work" heading block */}
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-6 md:mb-8 pt-10 md:pt-14">
            <p className="mb-[14px] text-[11px] font-bold uppercase tracking-[0.18em] text-[#b7c0ca]">
              {caseStudies.kicker}
            </p>
            <h2 className="mb-3 text-[clamp(28px,3.4vw,46px)] font-bold leading-[1.12] tracking-[-0.035em] text-[#f5f7fa]">
              {caseStudies.headingLine1}
              <br />
              <span className="text-[#7cbde3]">{caseStudies.headingLine2}</span>
            </h2>
            <div className="mx-auto mb-[18px] h-[3px] w-[50px] rounded-[5px] bg-[#7cbde3]" aria-hidden="true" />
            {caseStudies.description && (
              <p className="mx-auto max-w-[650px] px-4 text-sm leading-[1.55] text-[#b7c0ca] md:text-base">
                {caseStudies.description}
              </p>
            )}
          </div>
        </div>
        <div className="relative" ref={containerRef} style={{ height: 'auto' }}>
          <div className="overflow-hidden">
            <div className="flex gap-3 w-fit portfolio-carousel-scroll" ref={carouselRef}>
              {cardsToRender.map((card, index) => (
                <a
                  key={`${card.id}-${index}`}
                  href={card.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-[240px] sm:w-[280px] md:w-[320px] lg:w-[400px] flex-shrink-0 block"
                  style={{
                    pointerEvents: 'auto',
                    position: 'relative',
                    zIndex: 1,
                    marginTop: '20px',
                    marginBottom: '20px',
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                  }}
                >
                  <div
                    ref={(el) => {
                      cardsRef.current[index] = el
                    }}
                    className="card-content relative rounded-3xl overflow-hidden cursor-pointer group"
                    style={{
                      // will-change only on the track; the desktop tilt runs as a compositor animation.
                      willChange: 'auto',
                      transformStyle: 'flat',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      boxShadow: isMobile ? '0 6px 12px rgba(0, 0, 0, 0.35)' : '0 10px 20px 5px rgba(0, 0, 0, 0.4)',
                      touchAction: 'pan-x pan-y',
                      transform: 'translate3d(0,0,0)',
                      WebkitTransform: 'translate3d(0,0,0)',
                      transition: 'box-shadow 0.2s ease-out',
                    }}
                  >
                    {/* Background Layer - Image or Solid Color */}
                    <div className="absolute inset-0 w-full h-[360px] sm:h-[420px] md:h-[480px] lg:h-[600px] overflow-hidden">
                      {card.backgroundImage && card.design?.imagePosition ? (
                        <>
                          {/* Solid Color Background */}
                          <div
                            className="absolute inset-0 transition-all duration-500"
                            style={{
                              background: card.design?.cardColor || '#01010F',
                            }}
                          />
                          {/* Image positioned at bottom center */}
                          <Image
                            alt={card.title}
                            className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-auto h-[60%] sm:h-[65%] md:h-[70%] object-contain opacity-80 group-hover:opacity-90 transition-opacity duration-700 ease-out"
                            src={card.backgroundImage}
                            width={dims(card.backgroundImage)[0]}
                            height={dims(card.backgroundImage)[1]}
                            sizes={CARD_SIZES}
                            style={{
                              transform: 'translateX(-50%)',
                              filter: `brightness(${card.design?.brightness || 0.6}) contrast(${card.design?.contrast || 0.9})`,
                            }}
                          />
                        </>
                      ) : card.backgroundImage ? (
                        <>
                          <Image
                            alt={card.title}
                            className="w-full h-full object-cover"
                            src={card.backgroundImage}
                            fill
                            sizes={CARD_SIZES}
                            style={{
                              filter: `brightness(${card.design?.brightness || 1.2}) contrast(${card.design?.contrast || 1.3})`,
                            }}
                          />
                          {/* Dark Overlay - Card specific */}
                          <div
                            className="absolute inset-0 transition-all duration-500 group-hover:opacity-90"
                            style={{
                              background: `linear-gradient(to bottom, rgba(0,0,0,${(parseInt(card.design?.overlay?.from || '40')) / 100}), rgba(0,0,0,${(parseInt(card.design?.overlay?.via || '50')) / 100}), rgba(0,0,0,${(parseInt(card.design?.overlay?.to || '75')) / 100}))`,
                            }}
                          />
                        </>
                      ) : (
                        /* Solid Color Background */
                        <div
                          className="absolute inset-0 transition-all duration-500"
                          style={{
                            background: card.design?.cardColor || '#F5F5F5',
                          }}
                        />
                      )}
                    </div>

                    {/* Glassmorphism Container */}
                    <div className={`relative w-full h-[360px] sm:h-[420px] md:h-[480px] lg:h-[600px] flex flex-col justify-between ${card.design?.padding || 'p-6 sm:p-8 md:p-10'} z-30`}>
                      {/* Badge seal - top right corner */}
                      {card.badge && (
                        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 md:top-4 md:right-4 z-50 pointer-events-none select-none">
                          <Image
                            src={card.badge}
                            alt={card.badge.includes('tripled') ? 'Business Tripled' : 'Business Doubled'}
                            width={200}
                            height={200}
                            sizes="76px"
                            className="w-[52px] h-[52px] sm:w-[60px] sm:h-[60px] md:w-[68px] md:h-[68px] lg:w-[76px] lg:h-[76px] object-contain"
                            style={{
                              imageRendering: '-webkit-optimize-contrast',
                              filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))',
                            }}
                          />
                        </div>
                      )}
                      {/* Top Section - Logo */}
                      <div className={`flex flex-col ${card.design?.logoPosition === 'top-left' ? 'items-start' : 'items-center'} justify-start ${card.design?.logoPadding || 'pt-2 sm:pt-2 md:pt-3'}`}>
                        <Image
                          alt={`${card.title} Logo`}
                          src={card.logo}
                          width={dims(card.logo)[0]}
                          height={dims(card.logo)[1]}
                          sizes={CARD_SIZES}
                          className={`${card.design?.logoSize || 'h-32 sm:h-40 md:h-48 lg:h-56'} w-auto object-contain`}
                        />
                      </div>

                      {/* Bottom Section - Stats and CTA */}
                      <div className={`flex flex-col gap-4 ${card.design?.statsMargin || '-mt-12 sm:-mt-16 md:-mt-20'}`}>
                        {/* Stats Section - Enhanced with icons and gradients */}
                        {card.stats && (
                          <div className={`${card.design?.statsLayout === 'vertical' ? 'flex flex-col gap-3 sm:gap-4' : 'grid grid-cols-3 gap-3 sm:gap-4 text-center'} ${card.design?.statsWidth || ''} ${card.id === 3 || card.id === 4 ? 'mb-[60px]' : ''}`}>
                            {card.stats.map((stat, statIndex) => {
                              // Get icon based on stat label
                              const getIcon = (label) => {
                                if (label.toLowerCase().includes('lead')) {
                                  return (
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                  )
                                }
                                if (label.toLowerCase().includes('property') || label.toLowerCase().includes('sold') || label.toLowerCase().includes('properties cleaned')) {
                                  return (
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                    </svg>
                                  )
                                }
                                if (label.toLowerCase().includes('satisfaction') || label.toLowerCase().includes('customer satisfaction')) {
                                  return (
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                  )
                                }
                                if (label.toLowerCase().includes('coverage') || label.toLowerCase().includes('service coverage')) {
                                  return (
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                  )
                                }
                                if (label.toLowerCase().includes('growth') || label.toLowerCase().includes('revenue') || label.toLowerCase().includes('business growth')) {
                                  return (
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                    </svg>
                                  )
                                }
                                if (label.toLowerCase().includes('customer') || label.toLowerCase().includes('more customer')) {
                                  return (
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                  )
                                }
                                if (label.toLowerCase().includes('popularity') || label.toLowerCase().includes('more popularity')) {
                                  return (
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                    </svg>
                                  )
                                }
                                if (label.toLowerCase().includes('view')) {
                                  return (
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                  )
                                }
                                if (label.toLowerCase().includes('sponsor') || label.toLowerCase().includes('campaign')) {
                                  return (
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                  )
                                }
                                if (label.toLowerCase().includes('social')) {
                                  return (
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                    </svg>
                                  )
                                }
                                if (label.toLowerCase().includes('crm') || label.toLowerCase().includes('integration')) {
                                  return (
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                  )
                                }
                                if (label.toLowerCase().includes('website') || label.toLowerCase().includes('traffic')) {
                                  return (
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                    </svg>
                                  )
                                }
                                if (label.toLowerCase().includes('automation') || label.toLowerCase().includes('rate')) {
                                  return (
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                  )
                                }
                                return (
                                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                  </svg>
                                )
                              }

                              // Determine if background is light or dark
                              const isLightBackground = card.design?.cardColor && !card.backgroundImage && !card.design?.isDarkBackground
                              const textColorClass = isLightBackground ? 'text-gray-900' : 'text-white'
                              const textColorSecondaryClass = isLightBackground ? 'text-gray-700' : 'text-white/70'
                              const iconColorClass = isLightBackground ? 'text-gray-800' : 'text-white'
                              const textShadow = isLightBackground ? 'none' : '0 2px 10px rgba(0,0,0,0.5)'

                              return (
                                <div
                                  key={statIndex}
                                  className={card.design?.statsLayout === 'vertical' ? 'flex items-center gap-3 sm:gap-4 group/stat' : 'text-center group/stat'}
                                  style={{ fontFamily: 'DM Sans, sans-serif' }}
                                >
                                  <div className={`flex items-center ${card.design?.statsLayout === 'vertical' ? 'gap-2 sm:gap-3' : 'justify-center gap-1.5 sm:gap-2 mb-1'} opacity-80 group-hover/stat:opacity-100 transition-opacity duration-300`}>
                                    <div className={`${iconColorClass} group-hover/stat:${isLightBackground ? 'text-gray-900' : 'text-white/80'} transition-colors duration-300`}>
                                      {getIcon(stat.label)}
                                    </div>
                                    {card.design?.statsLayout === 'vertical' && (
                                      <div className="flex flex-col">
                                        <div
                                          className={`${textColorClass} text-lg sm:text-xl md:text-2xl font-bold transition-all duration-300`}
                                          style={{
                                            textShadow: textShadow
                                          }}
                                        >
                                          {stat.value}
                                        </div>
                                        <div className={`${textColorSecondaryClass} text-xs sm:text-sm font-medium mt-0.5 group-hover/stat:${isLightBackground ? 'text-gray-900' : 'text-white/90'} transition-colors duration-300`}>
                                          {stat.label}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                  {card.design?.statsLayout !== 'vertical' && (
                                    <>
                                      <div
                                        className={`${textColorClass} ${card.design?.statsValueSize || 'text-base sm:text-lg md:text-xl'} font-bold transition-all duration-300 break-words leading-tight`}
                                        style={{
                                          textShadow: textShadow
                                        }}
                                      >
                                        {stat.value}
                                      </div>
                                      <div className={`${textColorSecondaryClass} ${card.design?.statsLabelSize || 'text-xs sm:text-sm'} font-medium mt-0.5 group-hover/stat:${isLightBackground ? 'text-gray-900' : 'text-white/90'} transition-colors duration-300 break-words leading-tight`}>
                                        {stat.label}
                                      </div>
                                    </>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        )}

                        {/* CTA Button */}
                        <div className={`flex justify-center ${card.design?.cardColor && !card.backgroundImage ? 'relative z-30' : ''}`}>
                          <div
                            className={`${card.design?.cardColor && !card.backgroundImage ? 'bg-white text-black hover:bg-gray-100' : 'bg-white text-black hover:bg-gray-100'} px-5 py-3 sm:px-7 sm:py-4 rounded-xl font-bold text-sm sm:text-base shadow-xl inline-flex items-center gap-2`}
                            style={{ fontFamily: 'DM Sans, sans-serif' }}
                            data-gsap-hover-target="true"
                          >
                            See Case Study
                            <svg
                              className="w-4 h-4 sm:w-5 sm:h-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2.5"
                                d="M13 7l5 5m0 0l-5 5m5-5H6"
                              />
                            </svg>
                          </div>
                        </div>
                      </div>

                      {/* Vintage Decorative Element at Bottom */}
                      {card.design?.cardColor && !card.backgroundImage && (
                        <div className="absolute bottom-0 left-0 right-0 h-12 sm:h-16 overflow-hidden z-20">
                          {/* Vintage Pattern */}
                          <div
                            className="absolute inset-0 opacity-20"
                            style={{
                              backgroundImage: `repeating-linear-gradient(
                                45deg,
                                transparent,
                                transparent 10px,
                                rgba(0,0,0,0.1) 10px,
                                rgba(0,0,0,0.1) 20px
                              )`,
                            }}
                          />
                          {/* Vintage Border */}
                          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gray-400 to-transparent opacity-40" />
                          {/* Vintage Texture Overlay */}
                          <div
                            className="absolute inset-0"
                            style={{
                              background: `radial-gradient(circle at 2px 2px, rgba(0,0,0,0.15) 1px, transparent 0)`,
                              backgroundSize: '8px 8px',
                            }}
                          />
                        </div>
                      )}

                      {/* Glassmorphism Border */}
                      <div className="absolute inset-0 rounded-3xl border border-white/15 pointer-events-none" />
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-16 mt-2 flex items-center justify-center gap-1.5" role="group" aria-label="Case study carousel controls">
          <button type="button" className={controlClass} onClick={() => stepCards(-1)} aria-label="Previous case study">
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            className={controlClass}
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? 'Play case study carousel' : 'Pause case study carousel'}
          >
            {paused ? 'Play' : 'Pause'}
          </button>
          <button type="button" className={controlClass} onClick={() => stepCards(1)} aria-label="Next case study">
            <span aria-hidden="true">→</span>
          </button>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-20 max-w-4xl mx-auto pb-8">
          <h3 className="text-2xl md:text-3xl font-bold text-white mb-4" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Ready to be our next success story?
          </h3>
          <p className="text-white/70 text-lg mb-8 max-w-lg mx-auto" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Join the businesses that chose growth over stagnation.
          </p>
          <button
            type="button"
            onClick={() => {
              const contactSection = document.getElementById('contact')
              if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            }}
            className="inline-flex items-center justify-center gap-2 h-11 bg-[#7BB9E8] hover:bg-[#5fa6d6] text-white px-6 py-3 md:px-10 md:py-4 rounded-xl font-semibold text-base md:text-lg shadow-xl border border-[#7BB9E8]/30 w-full sm:w-auto"
            data-gsap-hover-target="true"
            style={{ fontFamily: 'DM Sans, sans-serif' }}
            suppressHydrationWarning
          >
            Schedule Your Call
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}


