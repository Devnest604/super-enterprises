// Business facts used across the layout. Source: the agency's existing website.
// Service titles/slugs mirror backend/app/seed_data.py; the full service
// content comes from the API.

export const SITE = {
  name: "Super Enterprises",
  tagline: "Your Trusted Travel Partner Since 1991",
  founded: 1991,
  // The family behind the agency: founded by Mr. U. Mohammed Aslam, now run by his son.
  founder: "Mr. U. Mohammed Aslam",
  owner: "Mr. U.M. Arif",
  // The agency's own photo of its front desk (About, Contact).
  officePhoto: "/office.jpg",
  address: ["Rehman Commercial Centre", "Near Service Bus Stand", "Udupi 576101, Karnataka"],
  landlines: ["0820 2520504", "0820 2531076", "0820 2531404"],
  mobiles: ["98451 22485", "98440 42019"],
  primaryPhone: "+919845122485",
  whatsapp: "919845122485",
  email: "superentudupi@yahoo.com",
  // The office pin, from the agency's Google Maps listing.
  geo: { lat: 13.3428035, lng: 74.7477723 },
  mapsUrl: "https://maps.google.com/?cid=18019088724531918527",
  // Shown until the live Places API feed is configured (see lib/data.js:getGoogleReviews).
  // Taken from the Google listing on 24 Nov 2026; update it now and then.
  google: { rating: 4.6, count: 63 },
  // Placeholders: paste each profile's full URL when the accounts exist.
  // An empty url keeps the icon visible but disabled.
  social: [
    { name: "Facebook", url: "" },
    { name: "Instagram", url: "" },
    { name: "LinkedIn", url: "" },
  ],
  currency: "INR",
};

/** Google Maps directions to the office. */
export const directionsUrl = () => `https://www.google.com/maps/dir/?api=1&destination=${SITE.geo.lat},${SITE.geo.lng}`;

export const SERVICES_NAV = [
  { slug: "air-tickets", title: "Air Tickets", icon: "Plane" },
  { slug: "reconfirmation", title: "Reconfirmation", icon: "BadgeCheck" },
  { slug: "passports", title: "Passports", icon: "BookUser" },
  { slug: "emigration", title: "Emigration", icon: "Globe2" },
  { slug: "visa-assistance", title: "Visa Assistance", icon: "Stamp" },
  { slug: "certificate-attestation", title: "Certificate Attestation", icon: "FileCheck2" },
  { slug: "bus-tickets", title: "Bus Tickets", icon: "Bus" },
  { slug: "umrah-hajj", title: "Umrah & Hajj", icon: "Moon" },
  { slug: "tourist-car-rental", title: "Tourist Car Rental", icon: "Car" },
];

export const NAV = [
  { href: "/", label: "Home" },
  {
    href: "/packages",
    label: "Packages",
    // `image` is a key of IMG in lib/images.js, shown as a thumbnail in the desktop menu.
    children: [
      { href: "/packages/india", label: "India Packages", blurb: "Kerala, Kashmir, Rajasthan, Goa and more", image: "keralaHouseboat" },
      { href: "/packages/international", label: "International Packages", blurb: "Dubai, Singapore, Bali, Thailand, Turkey", image: "dubai" },
      { href: "/packages/umrah-hajj", label: "Umrah & Hajj", blurb: "Guided pilgrimages from Udupi", image: "makkah" },
      { href: "/packages", label: "All Packages", blurb: "Search and filter every journey", image: "travelFlatlay" },
    ],
  },
  {
    href: "/services",
    label: "Services",
    children: [
      ...SERVICES_NAV.map((s) => ({ href: `/services/${s.slug}`, label: s.title, icon: s.icon })),
      { href: "/services", label: "All services", icon: "LayoutGrid" },
    ],
  },
  { href: "/currency-exchange", label: "Currency Exchange" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Chat link to the agency's WhatsApp, or to `number` (digits with country code) when the agency replies to someone. */
export const whatsappLink = (text = "Hello Super Enterprises, I would like to know more.", number = SITE.whatsapp) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

export const formatPrice = (amount, currency = SITE.currency) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
