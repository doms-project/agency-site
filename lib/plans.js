// Monthly plans for /pricing, from the V11 prototype's plan-catalog.json and pricing.html.
// The catalog is a configuration reference only: there is no checkout yet, so every plan button
// goes to the free audit with the plan preselected (/audit?plan=<key>).
//
// HOLD until Dom confirms. These stay null and the page renders nothing for a null value:
// - onboardingFee: the proposed $500 one-time onboarding fee
// - firstCharge: "first charge" totals ($785 / $1,350 / $2,750 in the developer notes)
// - guaranteeEligible: guarantee eligibility per plan (and any link to /guarantee)
// - the 24/7 answering and US-based receptionist features (see `held` on Essentials)

export const plansCurrency = 'USD'

// Proposed $500, "confirm with owner".
export const onboardingFee = null

export const plans = [
  {
    key: 'essentials',
    name: 'Essentials',
    monthly: 285,
    tagline: 'Never miss another opportunity.',
    seoHours: null,
    marketingHours: null,
    features: ['Monthly SEO reports', 'Website + CRM assistance', 'Customer support'],
    // Prototype features held until Dom confirms (not rendered):
    held: ['24/7 answering service for inbound leads', 'Real, trained US based receptionists'],
    cta: { label: 'Get started', href: '/audit?plan=essentials' },
    firstCharge: null,
    guaranteeEligible: null,
    checkoutUrl: null,
  },
  {
    key: 'growth',
    name: 'Growth',
    monthly: 850,
    tagline: 'Get found. Generate more qualified leads.',
    seoHours: 16,
    marketingHours: null,
    features: [
      'Everything in Essentials',
      '16 hours of SEO per month',
      'Google Business Profile optimization',
      'Local SEO + keyword tracking',
      'On-page website optimization',
    ],
    held: [],
    cta: { label: 'Start growing', href: '/audit?plan=growth' },
    featured: true,
    firstCharge: null,
    guaranteeEligible: null,
    checkoutUrl: null,
  },
  {
    key: 'dominate',
    name: 'Dominate',
    monthly: 2250,
    tagline: 'Accelerate your customer acquisition.',
    seoHours: null,
    marketingHours: 50,
    features: [
      'Everything in Essentials',
      '50 total marketing hours per month',
      'SEO and/or Google Ads management',
      'Advanced competitor analysis',
      'Conversion optimization',
      'Priority strategy support',
    ],
    held: [],
    cta: { label: 'Dominate your market', href: '/audit?plan=dominate' },
    firstCharge: null,
    guaranteeEligible: null,
    checkoutUrl: null,
  },
]

export const formatPrice = (amount) => `$${amount.toLocaleString('en-US')}`
