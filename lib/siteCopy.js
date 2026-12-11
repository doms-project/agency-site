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
