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
  // V11 says "From answering every call to building your Google visibility…"; the answering claim
  // is held until Dom confirms it.
  intro: 'Choose the level of support your business needs to build its Google visibility.',
  plansLabel: 'Monthly plans',
  perMonth: { visual: '/ month', spoken: 'per month' },
  adSpend: 'Ad spend is separate.',
  fine: [
    'Prices are monthly. Google Ads spend is not included in any plan.',
    'Marketing hours are total monthly service hours, not additional hours stacked across packages.',
  ],
  // HOLD until Dom confirms (null = not rendered):
  onboardingNote: null, // "$500 one-time onboarding fee"
  guaranteeLink: null, // "Guarantee eligibility" → /guarantee
  audit: {
    heading: 'Not sure which plan is right for you?',
    copy: 'Start with a free Google audit and a custom SEO game plan.',
    cta: { label: 'Claim my free Google audit', href: '/audit' },
  },
}
