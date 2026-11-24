// Business facts used across the layout. Source: the agency's existing website.
// Service titles/slugs mirror backend/app/seed_data.py; the full service
// content comes from the API.

export const SITE = {
  name: "Super Enterprises",
  tagline: "Your Trusted Travel Partner Since 1991",
  founded: 1991,
  city: "Udupi",
  address: ["Rehman Commercial Centre", "Near Service Bus Stand", "Udupi 576101, Karnataka"],
  landlines: ["0820 2520504", "0820 2531076", "0820 2531404"],
  mobiles: ["98451 22485", "98440 42019"],
  primaryPhone: "+919845122485",
  whatsapp: "919845122485",
  email: "superentudupi@yahoo.com",
  mapQuery: "Rehman Commercial Centre, Near Service Bus Stand, Udupi 576101",
  currency: "INR",
};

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
    children: [
      { href: "/packages/umrah-hajj", label: "Umrah & Hajj" },
      { href: "/packages/india", label: "India Packages" },
      { href: "/packages", label: "All Packages" },
    ],
  },
  {
    href: "/services",
    label: "Services",
    children: SERVICES_NAV.map((s) => ({ href: `/services/${s.slug}`, label: s.title })),
  },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Chat link to the agency's WhatsApp, or to `number` (digits with country code) when the agency replies to someone. */
export const whatsappLink = (text = "Hello Super Enterprises, I would like to know more.", number = SITE.whatsapp) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

export const formatPrice = (amount, currency = SITE.currency) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
