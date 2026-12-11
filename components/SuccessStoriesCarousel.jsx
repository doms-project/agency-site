'use client'

import { useEffect, useRef, useState } from 'react'
import { caseStudies } from '@/lib/siteCopy'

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

export default function SuccessStoriesCarousel() {
  const containerRef = useRef(null)
  const carouselRef = useRef(null)
  const cardsRef = useRef([])
  const animationRef = useRef(null)
  const rafRef = useRef(null)
  const perspectiveTickerRef = useRef(null)
  const [isMobile, setIsMobile] = useState(false)
  // Prev / Pause / Next controls. pausedRef mirrors `paused` for the imperative animation code below.
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)
  const reducedMotionRef = useRef(false)
  const swipeStateRef = useRef({
    isDragging: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    startTime: 0,
    velocity: 0,
    animationPaused: false,
    isSwipe: false, // Track if this is a swipe gesture
    rafId: null, // RAF ID for smooth updates
  })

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

  // Reduced motion: start paused (the controls still step through the cards).
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotionRef.current = media.matches
    if (media.matches) setPaused(true)
  }, [])

  useEffect(() => {
    pausedRef.current = paused
    if (carouselRef.current) carouselRef.current.style.animationPlayState = paused ? 'paused' : 'running'
  }, [paused])

  useEffect(() => {
    if (!containerRef.current || !carouselRef.current) return

    const container = containerRef.current
    const carousel = carouselRef.current
    const cards = cardsRef.current.filter(Boolean)
    // Capture ref value for cleanup to avoid React warning
    const currentRaf = rafRef.current

    if (cards.length === 0) return

    // Detect mobile device once for performance optimizations
    const isMobileDevice = window.innerWidth < 768 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)

    // Store cleanup function for GSAP resources
    let gsapCleanup = null

    // Dynamically import GSAP with error handling
    import('gsap').then(({ gsap }) => {
      // Disable 3D perspective for better performance - use simple 2D scrolling
      // 3D effects removed to eliminate lag

      // Get carousel dimensions for infinite loop
      const cardWidth = cards[0]?.offsetWidth || 320
      const gap = 12 // gap-3 = 12px
      const cardTotalWidth = cardWidth + gap
      const halfWidth = (cards.length * cardTotalWidth) / 2

      // Set initial position via CSS for better performance
      carousel.style.transform = 'translateX(0)'

      // Create infinite scrolling animation (right to left)
      // Enable CSS animation on both desktop and mobile; slower on mobile
      carousel.style.setProperty('--scroll-distance', `-${halfWidth}px`)
      const animationDuration = isMobileDevice ? 70 : 100
      carousel.style.animation = `portfolio-scroll-mobile ${animationDuration}s linear infinite`
      carousel.style.animationDuration = `${animationDuration}s`
      carousel.style.animationPlayState = pausedRef.current ? 'paused' : 'running'
      carousel.style.willChange = 'transform'

      // Force slow animation on mobile with inline style
      if (isMobileDevice) {
        carousel.setAttribute('data-mobile-carousel', 'true')
      }

      // Add swipe functionality for manual control on mobile
      if (isMobileDevice && carousel) {
        const swipeState = swipeStateRef.current

        const handleTouchStart = (e) => {
          swipeState.isDragging = true
          swipeState.startX = e.touches[0].clientX
          swipeState.startY = e.touches[0].clientY
          swipeState.currentX = e.touches[0].clientX
          swipeState.startTime = Date.now()
          swipeState.isSwipe = false // Reset swipe flag
          // Pause auto animation immediately for swipe and remember it
          swipeState.prevAnimation = carousel.style.animation
          carousel.style.animationPlayState = 'paused'
          swipeState.animationPaused = true
          carousel.style.transition = ''
          carousel.style.willChange = 'transform'

          // Get current transform position
          const transform = window.getComputedStyle(carousel).transform
          if (transform !== 'none') {
            const matrix = new DOMMatrix(transform)
            swipeState.currentTranslateX = matrix.m41
          } else {
            swipeState.currentTranslateX = 0
          }
        }

        const handleTouchMove = (e) => {
          if (!swipeState.isDragging) return

          const currentX = e.touches[0].clientX
          const currentY = e.touches[0].clientY
          const deltaX = Math.abs(currentX - swipeState.startX)
          const deltaY = Math.abs(currentY - swipeState.startY)

          // Determine if this is a swipe gesture (more horizontal than vertical movement)
          // and if movement exceeds threshold (10px)
          if (!swipeState.isSwipe && (deltaX > 8 || deltaY > 8)) {
            swipeState.isSwipe = deltaX > deltaY // Horizontal movement = swipe

            if (swipeState.isSwipe) {
              // Pause auto-scroll animation only when confirmed swipe
              carousel.style.animationPlayState = 'paused'
              carousel.style.animation = 'none'
              swipeState.animationPaused = true
              carousel.style.willChange = 'transform'
            }
          }

          // Only update carousel position if this is confirmed as a swipe
          if (swipeState.isSwipe) {
            const delta = currentX - swipeState.startX
            const newTranslateX = (swipeState.currentTranslateX || 0) + delta

            // Use requestAnimationFrame for smooth updates
            if (!swipeState.rafId) {
              swipeState.rafId = requestAnimationFrame(() => {
                carousel.style.transform = `translate3d(${newTranslateX}px, 0, 0)`
                swipeState.rafId = null
              })
            }

            e.preventDefault() // Prevent scrolling when swiping
          }

          swipeState.currentX = currentX
        }

        const handleTouchEnd = (e) => {
          if (!swipeState.isDragging) return

          // Cancel any pending RAF
          if (swipeState.rafId) {
            cancelAnimationFrame(swipeState.rafId)
            swipeState.rafId = null
          }

          const wasSwiping = swipeState.isSwipe
          swipeState.isDragging = false
          swipeState.isSwipe = false

          const resumeAnimation = () => {
            const animationDuration = isMobileDevice ? 70 : 100
            const currentTransform = window.getComputedStyle(carousel).transform
            let currentTranslateX = 0
            if (currentTransform !== 'none') {
              const matrix = new DOMMatrix(currentTransform)
              currentTranslateX = matrix.m41
            }
            const effectiveWidth = halfWidth || 1
            const progress = (Math.abs(currentTranslateX) % effectiveWidth) / effectiveWidth
            carousel.style.transition = ''
            // Keep current transform; just set animation with proper offset
            carousel.style.animation = `portfolio-scroll-mobile ${animationDuration}s linear infinite`
            carousel.style.animationDuration = `${animationDuration}s`
            carousel.style.animationDelay = `-${progress * animationDuration}s`
            carousel.style.animationPlayState = pausedRef.current ? 'paused' : 'running'
            swipeState.animationPaused = false
          }

          // Only apply momentum if this was a swipe gesture
          if (wasSwiping) {
            // Stop any transition and resume animation from current position (no momentum to reduce jitter)
            carousel.style.transition = ''
            carousel.style.willChange = 'auto'
            resumeAnimation()
          } else {
            // If not swiping, just resume animation immediately
            if (swipeState.animationPaused) {
              resumeAnimation()
              carousel.style.willChange = 'auto'
            }
          }
        }

        // Optimize touch event listeners for smooth performance
        carousel.addEventListener('touchstart', handleTouchStart, { passive: true })
        carousel.addEventListener('touchmove', handleTouchMove, { passive: false }) // passive: false to allow preventDefault
        carousel.addEventListener('touchend', handleTouchEnd, { passive: true })
        carousel.addEventListener('touchcancel', handleTouchEnd, { passive: true })

        // Ensure GPU acceleration
        carousel.style.transform = carousel.style.transform || 'translateZ(0)'
        carousel.style.WebkitTransform = carousel.style.WebkitTransform || 'translateZ(0)'

        carousel._swipeTouchStart = handleTouchStart
        carousel._swipeTouchMove = handleTouchMove
        carousel._swipeTouchEnd = handleTouchEnd
      }

      // OPTIMIZED: Add automatic 3D perspective tilt with throttling
      let perspectiveLastUpdate = 0
      const perspectiveThrottle = isMobileDevice ? 100 : 50 // Update less frequently on mobile

      const update3DPerspective = (forceUpdate = false) => {
        if (isMobileDevice) return // skip 3D updates on mobile to avoid flicker
        const now = Date.now()
        if (!forceUpdate && now - perspectiveLastUpdate < perspectiveThrottle) return
        perspectiveLastUpdate = now

        if (!container) return

        const containerRect = container.getBoundingClientRect()
        const containerCenter = containerRect.left + containerRect.width / 2

        cards.forEach((card) => {
          if (!card) return

          const cardRect = card.getBoundingClientRect()
          const cardCenter = cardRect.left + cardRect.width / 2

          // Calculate distance from center (-1 to 1, where 0 is center)
          const distanceFromCenter = (cardCenter - containerCenter) / (containerRect.width / 2)

          // OPTIMIZED: Reduced rotation effect (was 15, now 10)
          const maxRotation = isMobileDevice ? 8 : 10
          const rotateY = -distanceFromCenter * maxRotation

          // OPTIMIZED: Reduced lift effect (was 15, now 10)
          const maxLift = isMobileDevice ? 6 : 10
          const liftY = -Math.abs(distanceFromCenter) * maxLift + maxLift

          // OPTIMIZED: Reduced scale effect
          const maxScale = 1.03
          const minScale = 0.97
          const scale = maxScale - Math.abs(distanceFromCenter) * (maxScale - minScale)

          // OPTIMIZED: Less opacity variation
          const opacity = 1 - Math.abs(distanceFromCenter) * 0.2

          // Apply transforms - use CSS transition for smoothing
          card.style.transform = `perspective(1000px) rotateY(${rotateY}deg) translateY(${liftY}px) scale(${scale})`
          card.style.opacity = Math.max(0.8, opacity)
        })
      }

      // OPTIMIZED: Update 3D perspective with visibility check
      let isCarouselVisible = true
      const startPerspectiveUpdates = () => {
        const updateLoop = () => {
          if (isCarouselVisible) {
            update3DPerspective()
          }
          perspectiveTickerRef.current = requestAnimationFrame(updateLoop)
        }
        updateLoop()
      }

      if (!isMobileDevice) {
        startPerspectiveUpdates()
      }

      // Removed touch tilt - only using automatic carousel 3D perspective

      // Pause animation when not visible (IntersectionObserver) - especially important for mobile
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            // OPTIMIZED: Also pause perspective updates when not visible
            isCarouselVisible = entry.isIntersecting

            if (entry.isIntersecting) {
              // Resume when visible, unless the visitor paused it
              if (carousel) {
                carousel.style.animationPlayState = pausedRef.current ? 'paused' : 'running'
              }
            } else if (carousel) {
              // Pause when not visible to save resources
              carousel.style.animationPlayState = 'paused'
            }
          })
        },
        { threshold: 0.1 }
      )

      if (container) {
        observer.observe(container)
      }

      // Store cleanup function for GSAP resources
      gsapCleanup = () => {
        observer.disconnect()
        if (container && !isMobileDevice) {
          // Clean up tilt observer if it exists
          const tiltObserver = container._tiltObserver
          if (tiltObserver) {
            tiltObserver.disconnect()
          }
        }
        if (animationRef.current) {
          animationRef.current.kill()
          animationRef.current = null
        }
        if (rafRef.current) {
          cancelAnimationFrame(rafRef.current)
        }
        if (carousel && isMobileDevice) {
          // Clean up CSS animation on mobile
          carousel.style.animation = ''
          carousel.style.willChange = ''
        }
        // Clean up swipe handlers on carousel
        if (carousel) {
          if (carousel._swipeTouchStart) {
            carousel.removeEventListener('touchstart', carousel._swipeTouchStart)
          }
          if (carousel._swipeTouchMove) {
            carousel.removeEventListener('touchmove', carousel._swipeTouchMove)
          }
          if (carousel._swipeTouchEnd) {
            carousel.removeEventListener('touchend', carousel._swipeTouchEnd)
          }
        }

        // Clean up hover handlers and animations
        cards.forEach((card) => {
          if (card) {
            // Remove hover event listeners
            if (card._hoverEnter) {
              card.removeEventListener('mouseenter', card._hoverEnter)
            }
            if (card._hoverLeave) {
              card.removeEventListener('mouseleave', card._hoverLeave)
            }
            // Touch tilt removed - using automatic 3D perspective only
            // Kill GSAP animations
            gsap.killTweensOf(card)
            // Kill hover timelines on card images
            const cardImages = card.querySelectorAll('img')
            if (cardImages) {
              cardImages.forEach((img) => gsap.killTweensOf(img))
            }
          }
        })

        // Clean up button hover handlers
        const hoverTargets = container?.querySelectorAll('[data-gsap-hover-target="true"]')
        hoverTargets?.forEach((target) => {
          if (target._gsapHoverEnter) {
            target.removeEventListener('mouseenter', target._gsapHoverEnter)
          }
          if (target._gsapHoverLeave) {
            target.removeEventListener('mouseleave', target._gsapHoverLeave)
          }
          gsap.killTweensOf(target)
        })
      }
    }).catch((error) => {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to load GSAP for SuccessStoriesCarousel:', error)
      }
      // Fallback: Use CSS animations only on mobile, disable 3D effects on desktop
      if (isMobileDevice && carousel) {
        const cardWidth = cards[0]?.offsetWidth || 320
        const gap = 12
        const cardTotalWidth = cardWidth + gap
        const mobileHalfWidth = (cards.length * cardTotalWidth) / 2
        carousel.style.setProperty('--scroll-distance', `-${mobileHalfWidth}px`)
        // Much slower animation for better viewing on mobile
        carousel.style.animation = `portfolio-scroll-mobile ${70}s linear infinite`
        carousel.style.animationPlayState = pausedRef.current ? 'paused' : 'running'
      }
    })

    // Cleanup function for useEffect
    return () => {
      // Cancel perspective animation loop
      if (perspectiveTickerRef.current) {
        cancelAnimationFrame(perspectiveTickerRef.current)
        perspectiveTickerRef.current = null
      }

      // Call GSAP cleanup if it was set
      if (gsapCleanup) {
        gsapCleanup()
      }
      // Also clean up non-GSAP resources
      if (currentRaf) {
        cancelAnimationFrame(currentRaf)
      }
      if (carousel && isMobileDevice) {
        carousel.style.animation = ''
        carousel.style.willChange = ''
      }
    }
  }, [])

  // Move the carousel by one card (dir: -1 previous, 1 next). Stepping pauses auto-scroll, like V11.
  const stepCards = (dir) => {
    const carousel = carouselRef.current
    const anim = carousel?.getAnimations?.().find((a) => a.animationName === 'portfolio-scroll-mobile')
    const firstCard = carousel?.firstElementChild
    if (!anim || !firstCard) return
    pausedRef.current = true
    carousel.style.animationPlayState = 'paused'
    setPaused(true)

    const duration = anim.effect.getComputedTiming().duration
    const distance = Math.abs(parseFloat(carousel.style.getPropertyValue('--scroll-distance'))) || 1
    const delta = dir * ((firstCard.offsetWidth + 12) / distance) * duration // 12px = gap-3
    let from = anim.currentTime ?? 0
    // Stay in the active phase: shifting by whole loops looks identical.
    if (from + delta < 0) from += Math.ceil(-(from + delta) / duration) * duration

    if (reducedMotionRef.current) {
      anim.currentTime = from + delta
      return
    }
    const t0 = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / 450)
      anim.currentTime = from + delta * (1 - Math.pow(1 - t, 3))
      if (t < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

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
                      willChange: 'transform',
                      transformStyle: isMobile ? 'flat' : 'preserve-3d',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      boxShadow: isMobile ? '0 6px 12px rgba(0, 0, 0, 0.35)' : '0 10px 20px 5px rgba(0, 0, 0, 0.4)',
                      touchAction: 'pan-x pan-y',
                      transform: 'translate3d(0,0,0)',
                      WebkitTransform: 'translate3d(0,0,0)',
                      transition: isMobile ? 'transform 0.08s ease-out' : 'transform 0.15s ease-out, opacity 0.15s ease-out',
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
                          <img
                            alt={card.title}
                            className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-auto h-[60%] sm:h-[65%] md:h-[70%] object-contain opacity-80 group-hover:opacity-90 transition-opacity duration-700 ease-out"
                            src={card.backgroundImage}
                            loading="lazy"
                            decoding="async"
                            fetchPriority={index < 3 ? 'high' : 'low'}
                            style={{
                              willChange: 'auto',
                              transform: 'translateZ(0) translateX(-50%)',
                              contentVisibility: 'auto',
                              filter: `brightness(${card.design?.brightness || 0.6}) contrast(${card.design?.contrast || 0.9})`,
                            }}
                          />
                        </>
                      ) : card.backgroundImage ? (
                        <>
                          <img
                            alt={card.title}
                            className="w-full h-full object-cover"
                            src={card.backgroundImage}
                            loading="lazy"
                            decoding="async"
                            fetchPriority={index < 3 ? 'high' : 'low'}
                            style={{
                              transform: 'translateZ(0)',
                              transformStyle: 'preserve-3d',
                              backfaceVisibility: 'hidden',
                              contentVisibility: 'auto',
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
                          <img
                            src={card.badge}
                            alt={card.badge.includes('tripled') ? 'Business Tripled' : 'Business Doubled'}
                            width={200}
                            height={200}
                            loading="lazy"
                            decoding="async"
                            className="w-[52px] h-[52px] sm:w-[60px] sm:h-[60px] md:w-[68px] md:h-[68px] lg:w-[76px] lg:h-[76px] object-contain"
                            style={{
                              imageRendering: '-webkit-optimize-contrast',
                              filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))',
                              transform: 'translateZ(0)',
                              willChange: 'transform',
                            }}
                          />
                        </div>
                      )}
                      {/* Top Section - Logo */}
                      <div className={`flex flex-col ${card.design?.logoPosition === 'top-left' ? 'items-start' : 'items-center'} justify-start ${card.design?.logoPadding || 'pt-2 sm:pt-2 md:pt-3'}`}>
                        <img
                          alt={`${card.title} Logo`}
                          src={card.logo}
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


