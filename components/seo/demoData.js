// Example data for the /seo demos (prototype seo.html). Fictional people, businesses and figures:
// every panel that shows them is labeled as an example.

export const funnelStages = [
  { label: 'Google Searches', value: 14758, width: '100%', icon: 'search' },
  { label: 'Website Clicks', value: 879, width: '84%', icon: 'cursor' },
  { label: 'Leads', value: 214, width: '70%', icon: 'person' },
  { label: 'Calls Answered', value: 167, width: '58%', icon: 'phone' },
  { label: 'Booked Appointments', value: 83, width: '44%', icon: 'calendar' },
  { label: 'Jobs Won', value: 41, width: '31%', icon: 'check', jobs: true },
]

export const funnelTotals = {
  searches: 14758,
  rate: 24.3, // 214 leads ÷ 879 clicks
  pipeline: 143500, // 41 jobs × $3,500
  revenue: 143500,
  revenueLine: '41 jobs won × $3,500 average job value',
  bars: [32, 46, 40, 58, 52, 72, 92],
}

export const exampleFeed = [
  { name: 'Sarah Johnson', company: 'Tech Solutions', time: '2m ago', status: 'New lead', avatar: 'SJ' },
  { name: 'Michael Brown', company: 'Growth Labs', time: '5m ago', status: 'Call answered', avatar: 'MB' },
  { name: 'Emily Davis', company: 'Innovate Co.', time: '8m ago', status: 'Booked estimate', avatar: 'ED' },
  { name: 'David Wilson', company: 'NextGen Systems', time: '12m ago', status: 'New lead', avatar: 'DW' },
  { name: 'Jessica Martinez', company: 'Brand Elevate', time: '15m ago', status: 'Booked appointment', avatar: 'JM' },
]

// Receptionist panel per story step: [mode, title, subtitle, status line].
export const callStates = [
  ['idle', 'Ready to answer', 'Monitoring incoming leads', 'Waiting for the next customer.'],
  ['idle', 'Ready to answer', 'Monitoring incoming leads', 'Customers are discovering your business.'],
  ['ring', 'Customer calling', 'Incoming call · Oak & Stone Construction', 'Connecting to your receptionist…'],
  ['talk', 'Call connected', 'Speaking with a potential customer', 'Thanks for calling Oak & Stone! How can I help?'],
  ['talk', 'Call connected', 'Speaking with a potential customer', '“Thanks for calling Oak & Stone! How can I help?”'],
  ['filter', 'Screening incoming call', 'Unwanted sales call filtered', 'Spam screened out. Genuine leads qualified.'],
  ['done', 'Lead details delivered', 'Appointment confirmed', 'Contact information sent to you.'],
]

export const storySteps = [
  { name: 'Search', line: 'Two potential customers search Google for local services.' },
  { name: 'Rank', line: 'Your business gets discovered in Google search results.' },
  { name: 'Visit', line: 'They click through, explore the website and find a clear call to action.' },
  { name: 'Convert', line: 'One visitor submits a form. The other calls your business.' },
  { name: 'Answer', line: 'Your US based receptionist answers using your company name and custom script.' },
  { name: 'Filter', line: 'We screen unwanted sales calls and qualify genuine opportunities.' },
  { name: 'Deliver', line: 'Lead information goes directly to you. We can also book appointments on your calendar.' },
]

export const crmStart = { counts: [214, 167, 83, 41], card: { name: 'Alex M.', source: 'Website form' } }
export const crmColumns = ['New', 'Qualified', 'Booked', 'Won']
export const crmNames = ['Taylor R.', 'Jamie L.', 'Jordan K.', 'Alex M.']
export const crmNotes = ['', 'Follow-up sent', 'Reminder set', 'Job won']
export const crmMessages = [
  'New inquiry captured · source tracked',
  'Lead qualified · nurture sequence started',
  'Appointment booked · reminder scheduled',
  'Job won · opportunity updated',
]
