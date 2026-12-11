// Example data for /local-seo (prototype local-seo.html). The ranking simulation, industries and the
// sample audit are illustrative: fictional competitors, modeled figures, not forecasts.

export const leadPanels = [
  { title: '⌂ Real estate inquiries', tag: 'Buyer leads', target: 64, line: 0.85, request: 'Home buyer inquiry', done: 'New inquiry ✓', at: 0.25 },
  { title: '⚒ Construction inquiries', tag: 'Quote requests', target: 114, line: 1, request: 'New project estimate', done: 'New request ✓', at: 0.4 },
  { title: '⌂ Home services inquiries', tag: 'Service calls', target: 89, line: 0.92, request: 'New service appointment', done: 'New booking ✓', at: 0.3 },
]

export const legend = [
  { color: '#168650', label: '1–3', title: 'Top 3 on Google', note: 'High visibility' },
  { color: '#b85f10', label: '4–10', title: 'Positions 4–10', note: 'Room to improve' },
  { color: '#d54a50', label: '11+', title: 'Position 11 or lower', note: 'Low visibility' },
]

export const industryGroups = [
  {
    title: 'High-value customer acquisitions',
    items: [
      ['Real estate', 'Agents, brokers, home buyers and property investment'],
      ['Construction', 'Residential and commercial builders, remodeling, design-build firms'],
      ['Law firms', 'Personal injury, estate planning, family law'],
      ['Dental & medical practices', 'Implants, orthodontics, elective care'],
      ['Restoration companies', 'Water, fire and mold remediation'],
      ['Roofing & HVAC', 'Replacement projects and service contracts'],
      ['Industrial & manufacturing', 'Equipment suppliers, fabrication, distributors'],
      ['Senior living & home care', 'Assisted living and private care'],
      ['Financial & insurance services', 'Insurance agencies, mortgage lenders and wealth management firms'],
    ],
  },
  {
    title: 'Local businesses we work with',
    items: [
      ['Home services', 'Plumbing, electrical, landscaping, pest control'],
      ['Salons & spas', 'Hair, nails and beauty studios'],
      ['Pet services', 'Dog grooming, boarding, veterinary clinics'],
      ['Automotive', 'Repair, collision, dealerships'],
      ['Commercial services', 'Cleaning, security, facilities maintenance'],
      ['Accounting & tax services', 'CPAs, bookkeeping and tax preparation'],
      ['Fitness & wellness', 'Gyms, personal training and wellness studios'],
      ['Restaurants & hospitality', 'Restaurants, catering and event venues'],
    ],
  },
]

export const auditTiles = [
  { value: 'Not in top 20', color: '#d84950', bg: '#fceae3', label: 'Google Maps', note: 'Sample local ranking grid' },
  { value: '17 / mo', color: '#d84950', bg: '#fce6ee', label: 'Est. organic visits', note: 'Illustrative current traffic' },
  { value: '4 / 100', color: '#d39320', bg: '#fcf2db', label: 'Authority score', note: 'Example website authority' },
  { value: '4.9 ★ · 24', color: '#10aabd', bg: '#e2f5fa', label: 'Google Business Profile', note: 'Example rating and review count' },
]

export const rankRows = [
  { num: '1', name: 'Competitor 1', meta: '820 est. visits/mo · position #1', bar: '100.00%', month: '$164,000', year: '/ mo · $1,968,000/yr' },
  { num: '2', name: 'Competitor 2', meta: '560 est. visits/mo · position #2', bar: '68.29%', month: '$112,000', year: '/ mo · $1,344,000/yr' },
  { num: '3', name: 'Competitor 3', meta: '365 est. visits/mo · position #3', bar: '44.51%', month: '$73,000', year: '/ mo · $876,000/yr' },
  { num: '4', name: 'Competitor 4', meta: '240 est. visits/mo · position #4', bar: '29.27%', month: '$48,000', year: '/ mo · $576,000/yr' },
  { num: '5', name: 'Competitor 5', meta: '145 est. visits/mo · position #5', bar: '17.68%', month: '$29,000', year: '/ mo · $348,000/yr' },
  { num: 'YOU', name: 'You rank here', meta: '17 est. visits/mo · outside top 20', bar: '0.35%', month: '$560', year: '/ mo · $6,720/yr', current: true },
]

export const demandRows = [
  ['Roofing', '100.0%', '8,600'],
  ['Remodeling / general contractor', '39.5%', '3,400'],
  ['Painting', '24.4%', '2,100'],
  ['Siding', '17.4%', '1,500'],
  ['Flooring', '15.1%', '1,300'],
  ['Basement', '9.3%', '800'],
  ['Other remodeling', '7.0%', '600'],
]

export const deliverables = [
  ['01', 'Competitor analysis', 'See who ranks ahead of you and why.'],
  ['02', 'Personalized ranking game plan', 'Understand what it takes to beat them with a custom ranking strategy.'],
  ['03', 'Roadmap & timeframe', 'Receive a phased action plan with milestones, estimated timelines and measurable progress targets.'],
]

export const roadmap = ['Days 1–30 · Foundation', 'Days 31–60 · Build visibility', 'Days 61–90 · Measure & refine']
