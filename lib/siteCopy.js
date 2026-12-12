// Single source for marketing claims shown on the site.
//
// Rules:
// - Where the live site already says something, keep its wording here (marked LIVE).
// - Wording taken from the V11 prototype is marked V11 and still needs owner sign-off.
// - `null` means "do not render" until the owner (Dom) confirms the claim is substantiated.
//   Components must skip any null entry rather than fall back to other text.

export const hero = {
  // V11. No live equivalent.
  eyebrow: 'Your competition won’t thank us. You will.',

  // V11 rotating headline: "MORE <word>."
  headlinePrefix: 'More',
  rotatingWords: ['Appointments', 'Leads', 'Jobs', 'Deals', 'Revenue', 'Sales'],
  // Screen-reader version of the rotating headline.
  headlineLabel: 'More appointments, leads, jobs, deals, revenue and sales.',

  // LIVE: current hero line 2.
  guaranteeHeadline: 'Guaranteed — Or You Don’t Pay.',

  // LIVE: current guarantee badge text and link.
  guaranteeScope: {
    text: 'Qualify and we don’t deliver?',
    emphasis: 'You don’t pay.',
    linkLabel: 'See terms.',
    href: '/refund-policy',
  },

  // V11.
  summary: 'We help businesses compete for #1 on Google & skyrocket their growth.',

  // V11 label; destination per V11 plan.
  cta: { label: 'Claim my free Google audit', href: '/audit' },

  // V11 "$1,000 Value — Yours Free". Hidden until the audit value is substantiated.
  auditValue: null,

  // V11 "what's included" chips.
  auditIncludes: ['Google Audit', 'Competitor Analysis', 'Custom SEO Game Plan'],

  // LIVE: current hero badge.
  partnerBadge: { label: 'GoHighLevel Plus Partner', imageAlt: 'GoHighLevel' },

  // V11 benefit strip. `icon` is a neutral icon key (no third-party logos).
  benefits: [
    // V11 "100% / Calls answered 24/7". Hidden until call-answering capacity is confirmed.
    null,
    { icon: 'search', title: 'Built to compete for #1', subtitle: 'On Google' },
    { icon: 'calendar', title: 'Qualified appointments', subtitle: 'Or you don’t pay' },
  ],

  // V11 wording + LIVE link label/destination. Shown under the benefits because they repeat the guarantee.
  benefitsTerms: {
    text: 'Qualified appointment guarantee. Eligibility and terms apply.',
    linkLabel: 'See terms.',
    href: '/refund-policy',
  },
}

// Section after the hero (V11 "service intro").
export const serviceIntro = {
  // V11.
  kicker: 'Not your average marketing agency',
  headingLine1: 'We don’t just generate leads.',
  headingLine2: 'We turn them into appointments.',

  // V11 supporting copy, typed once on scroll. Each entry is one sentence; null entries are skipped.
  copy: [
    'We get you found on Google, generate + qualify your leads, and book appointments directly on your calendar.',
    // V11 "Every call answered by a real, trained US based receptionist."
    // Hidden until call-answering coverage is confirmed (same claim as the hero's "100% calls answered").
    null,
  ],

  // Illustrative only: shown with an "Example notifications" caption, never as live activity.
  exampleNotificationsCaption: 'Example notifications',
  exampleNotifications: [
    { icon: 'spark', title: 'New lead', detail: 'Website inquiry received' },
    { icon: 'phone', title: 'Incoming call', detail: 'Answered by our team' },
    { icon: 'search', title: 'Google search', detail: 'New customer discovery' },
    { icon: 'check', title: 'Appointment booked', detail: 'Added to your calendar' },
  ],
}

// Results strip. LIVE values and labels (previous hero stats), not the V11 85 / 3,500+ / 4,000+.
export const stats = {
  // V11.
  kicker: 'Real businesses. Real results.',
  items: [
    { icon: 'building', value: 35, suffix: '+', label: 'Long-term clients' },
    { icon: 'phone', value: 25000, suffix: '+', label: 'Calls Received' },
    { icon: 'users', value: 1250, suffix: '+', label: 'Leads Generated' },
  ],
}

// Case studies heading (V11 "Our work" block above the SuccessStoriesCarousel).
export const caseStudies = {
  kicker: 'Our work',
  headingLine1: 'Real Results. Real Businesses.',
  headingLine2: 'Real Growth.',
  // LIVE: current description under the case studies heading.
  description:
    'See how we’ve transformed businesses across industries with proven strategies and measurable outcomes.',
}

// V11 "Crush your competition" block after the case studies (components/CrushSection.jsx).
export const crush = {
  label: 'Crush your competition', // accessible name of the headline artwork
  badge: { before: 'On Google', plus: '+', after: 'Everywhere.' },
  callout: { before: 'Want to rank ', strong: '#1 on Google?' },
  cta: { label: 'Get my free audit', href: '/audit' },
}

// V11 bottom CTA ("yo-end") after the crush block (components/BottomCta.jsx).
export const bottomCta = {
  heading: 'See how we turn searches into customers.',
  // V11 says "…lead-generation system, live answering team and CRM workflow…"; the answering-team
  // claim is left out until Dom confirms it (same as serviceIntro.copy[1]).
  copy: 'Explore the Google lead-generation system and CRM workflow behind every booked appointment.',
  primary: { label: 'Explore our SEO & lead system', href: '/seo' },
  secondary: { label: 'Explore local SEO and the sample audit', href: '/local-seo' },
  auditLink: { label: 'Claim your free Google audit', href: '/audit' },
}

// /pricing page (app/pricing). Plans and prices live in lib/plans.js.
export const pricing = {
  meta: {
    title: 'Pricing | Yo Marketing',
    description:
      'Monthly SEO and marketing plans from Yo Marketing: Essentials $285/mo, Growth $850/mo and Dominate $2,250/mo. Ad spend is separate. Start with a free Google audit.',
    canonical: 'https://www.yomarketingco.com/pricing',
  },
  eyebrow: 'Pricing & growth plans',
  heading: { before: 'More business.', accent: 'Less guesswork.' },
  intro: 'From answering every call to building your Google visibility, choose the level of support your business needs.',
  plansLabel: 'Monthly plans',
  perMonth: { visual: '/ month', spoken: 'per month' },
  // Prototype fine print, minus the held parts.
  fine: 'Google Ads spend is separate. Marketing hours are total monthly service hours, not additional hours stacked across packages.',
  // HOLD until Dom confirms (null = not rendered):
  onboardingNote: null, // "$500 one-time onboarding fee"
  guaranteeLink: null, // "Guarantee eligibility" → /guarantee
  usageNote: null, // "Phone/SMS and other usage limits or charges must be disclosed before checkout."
  audit: {
    heading: 'Not sure which plan is right for you?',
    copy: 'Start with a free Google audit and a custom SEO game plan.',
    cta: { label: 'Claim my free Google audit', href: '/audit' },
  },
}

// /audit page (app/audit). Prototype audit.html wording; options and validation live in lib/auditForm.js.
export const auditPage = {
  meta: {
    title: 'Free Google Audit | Yo Marketing',
    description:
      'Request a free Google audit from Yo Marketing: a Google visibility audit, competitor analysis and a custom SEO game plan for your business.',
    canonical: 'https://www.yomarketingco.com/audit',
  },
  kicker: 'Your free Google audit',
  heading: { before: 'Outrank your competition.', accent: 'Start with a plan.' },
  intro:
    "Tell us about your business. We'll review your Google presence, identify missed opportunities and map out a custom growth strategy.",
  // HOLD until Dom confirms (null = not rendered):
  value: null, // "$1,000 value — yours free."
  guaranteeNote: null, // "The appointment guarantee requires $10,000+ average monthly gross revenue and additional approval. The audit is available without guarantee eligibility."
  perks: [
    { title: 'Google visibility audit', copy: 'See where you stand in local search and Maps.' },
    { title: 'Competitor analysis', copy: 'Discover where your competitors have an advantage.' },
    { title: 'Custom SEO game plan', copy: 'Get a strategy tailored to your goals, lead flow and budget.' },
  ],
  formHeading: 'Claim your free Google audit',
  formIntro: 'A few questions help us prepare the right recommendations.',
  requiredNote: 'Fields marked * are required.',
  sections: { business: 'About your business', goals: 'Your growth goals' },
  // Wording is versioned: bump AUDIT_CONSENT_VERSION in lib/auditForm.js when it changes.
  consent: {
    before: 'I agree that YO Marketing Co may contact me by phone or email about this audit request. I have read the',
    link: { label: 'privacy notice', href: '/privacy-policy' },
    after: '.',
  },
  submit: 'Claim my free Google audit',
  sending: 'Sending…',
  // Not in the prototype (its status line was a preview message). Needs Dom's OK.
  success: {
    heading: 'Thank you. Your audit request has been received.',
    copy: "We'll contact you by phone or email about your free Google audit.",
  },
  errors: {
    summary: 'Please fix the highlighted fields.',
    failed: "We couldn't send your request. Your answers are still here, so please try again.",
    rateLimited: 'Too many requests from this connection. Please wait a few minutes and try again.',
    retry: 'Try again',
  },
}

// /seo page (app/seo). Prototype seo.html wording; demo data lives in components/seo/demoData.js.
export const seoPage = {
  meta: {
    title: 'SEO & Lead Generation | Yo Marketing',
    description:
      'See how Google searches become calls, qualified leads, booked appointments and jobs: an illustrative lead funnel, US based receptionists and CRM follow-up from Yo Marketing.',
    canonical: 'https://www.yomarketingco.com/seo',
  },
  eyebrow: 'SEO & lead generation',
  heading: 'Turn Google Searches Into Customers.',
  intro: 'See how search traffic becomes calls, qualified leads, booked appointments and real jobs.',
  note:
    'Example scenario only, not actual client results or a guarantee. 214 leads ÷ 879 clicks ≈ 24.3%; revenue assumes 41 jobs × $3,500.',
  story: {
    eyebrow: 'Live answering service',
    heading: 'Real People. Real Lead Capture.',
    intro: 'You focus on the job. Your personal receptionist handles the leads.',
    closing: 'More leads. Less spam. More time.',
    copy: 'As leads come in, we manage and qualify them and instantly send their information to you. We save you time and capture more leads.',
    note: 'Illustrative workflow · appointment booking optional · fictional businesses and activity.',
  },
  bridge: {
    heading: 'What could stronger local visibility look like?',
    copy: 'Explore a simulated ranking map, the industries we serve, and a sample competitor audit.',
    cta: { label: 'EXPLORE LOCAL SEO', href: '/local-seo' },
  },
  end: {
    heading: 'Ready to build your own lead engine?',
    copy: 'Find out where your business stands on Google and get a custom plan to improve your visibility and lead flow.',
    cta: { label: 'CLAIM MY FREE GOOGLE AUDIT', href: '/audit' },
    secondary: { label: 'Compare growth plans', href: '/pricing' },
  },
}

// /local-seo page (app/local-seo). Prototype local-seo.html wording; example data lives in
// components/local-seo/localSeoData.js. Every figure on the page is modeled/example data.
export const localSeoPage = {
  meta: {
    title: 'Local SEO | Yo Marketing',
    description:
      'An illustrative 90-day Google Maps ranking simulation, the industries we serve, and a look inside a sample local SEO audit from Yo Marketing. All figures are examples.',
    canonical: 'https://www.yomarketingco.com/local-seo',
  },
  eyebrow: 'Local SEO • Lead generation',
  heading: 'From overlooked to the first choice.',
  intro: 'Imagine what 90 days of stronger Google visibility could look like for your business.',
  simulationNote: 'Illustrative simulation • Not live Google data or guaranteed results',
  industries: {
    eyebrow: 'Industries we serve',
    heading: 'Be the first business they find.',
    copy: 'Ranking prominently on Google matters most when customers are actively searching for a trusted provider. We help businesses compete for that visibility.',
  },
  audit: {
    eyebrow: 'A look inside your SEO audit',
    heading: 'See what ranking higher could be worth.',
    copy: 'Find out where you stand, who is getting found ahead of you, and how much additional business stronger search visibility could bring.',
    // V11 "$1,000 worth of data and research". Held until the audit value is substantiated.
    value: null,
    // Added (not in the prototype): the report's figures are examples, not forecasts.
    exampleNote:
      'Example report: fictional competitors and modeled figures for illustration only. Dollar amounts are examples, not forecasts or promised results.',
    cta: { label: 'Get your free SEO audit', href: '/audit' },
  },
}

// 404 page (app/not-found.jsx).
export const notFoundPage = {
  meta: {
    title: 'Page not found | Yo Marketing',
    description: 'This page could not be found. Go to the Yo Marketing home page, see pricing or claim a free Google audit.',
  },
  eyebrow: 'Error 404',
  heading: 'This page could not be found.',
  copy: 'The link may be old or mistyped. Try one of these instead:',
  linksLabel: 'Helpful links',
  links: [
    { label: 'Home', href: '/', primary: true },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Free Google audit', href: '/audit' },
  ],
}

// /services/* pages: per-page metadata (the pages are client components; see lib/serviceMetadata.js).
export const servicePages = {
  'seo-services': {
    title: 'SEO Services | Yo Marketing',
    description:
      'SEO services from Yo Marketing: keyword research, on-page optimization and local SEO to help your business show up where customers search on Google.',
  },
  'google-business-profile': {
    title: 'Google Business Profile Optimization | Yo Marketing',
    description:
      'Google Business Profile optimization from Yo Marketing, so your business shows up where customers are looking on Google Search and Maps.',
  },
  'lead-generation': {
    title: 'Lead Generation | Yo Marketing',
    description:
      'Lead generation campaigns from Yo Marketing, built with strategic targeting and conversion-focused design to bring your business more leads.',
  },
  'website-design': {
    title: 'Website Design | Yo Marketing',
    description:
      'Website design from Yo Marketing: modern, fast, mobile-first websites built to turn visitors into customers for your business.',
  },
}
