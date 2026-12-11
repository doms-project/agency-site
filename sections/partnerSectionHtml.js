// Partner logos for the homepage marquee (rendered by components/PartnerLogos.jsx).
// Same logo files and alt text as before; `width`/`height` are each file's intrinsic size,
// `displayHeight` is the desktop height in px (scaled down on mobile in CSS).
// The ChatGPT logo's commas must be sent as %2C: the static file server 404s on raw commas, and the
// image optimizer rejects the name, so it is also served `unoptimized`.
export const partnerLogos = [
  { src: '/images/ghl.png', alt: 'GoHighLevel', width: 1853, height: 420, displayHeight: 30, invert: true },
  { src: '/logo/justin sells vegas.png', alt: 'Justin Sells Vegas', width: 1536, height: 1024, displayHeight: 110 },
  { src: '/uploads/cle home logo2.png', alt: 'CLE Home', width: 1024, height: 1024, displayHeight: 76 },
  { src: '/logo/Logo Rent a scooter tulum.png', alt: 'Rent a Scooter Tulum', width: 964, height: 498, displayHeight: 60 },
  { src: '/logo/ChatGPT Image Sep 18%2C 2025%2C 11_14_48 PM.png', alt: 'Mahoning Home Buyer', width: 1024, height: 1024, displayHeight: 90, unoptimized: true },
  { src: '/uploads/gts-logo.png', alt: 'GTS Roadside', width: 1024, height: 1024, displayHeight: 68 },
  { src: '/uploads/6a43d8c64c02d14b8da1ff81.webp', alt: 'Helical Foundation Repair', width: 1826, height: 560, displayHeight: 46 },
  { src: '/uploads/6a347098de4900e889a65a16.png', alt: 'Ohio Inspired Electric', width: 1024, height: 1032, displayHeight: 76 },
]
