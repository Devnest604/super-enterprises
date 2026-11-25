// Placeholder photography (Unsplash licence) for non-package imagery, until the
// agency supplies its own. Package photos live in the database.
const u = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=2000&q=80`;

export const IMG = {
  madinah: u("1591604129939-f1efa4d9f7fa"),
  kaaba: u("1564769625905-50e93615e769"),
  makkah: u("1565552645632-d725f8bfc19a"),
  keralaHouseboat: u("1602216056096-3b40cc0c9944"),
  keralaBackwaters: u("1593693397690-362cb9666fc2"),
  kashmir: u("1595815771614-ade9d652a65d"),
  himalaya: u("1544735716-392fe2489ffa"),
  peaks: u("1506905925346-21bda4d32df4"),
  rajasthanFort: u("1599661046289-e31897846e41"),
  tajArch: u("1548013146-72479768bada"),
  taj: u("1524492412937-b28074a5d7da"),
  goa: u("1512343879784-a960bf40e7f2"),
  beach: u("1507525428034-b723cf961d3e"),
  coorg: u("1609920658906-8223bd289001"),
  dubai: u("1512453979798-5ea266f8880c"),
  bali: u("1537996194471-e657df975ab4"),
  istanbul: u("1524231757912-21f4fe3a7200"),
  // Service photos, each chosen to show the service itself.
  planeWing: u("1436491865332-7a61a109cc05"),
  airportTraveller: u("1530521954074-e64f6810b32d"),
  runway: u("1556388158-158ea5ccacbd"),
  passports: u("1578894381163-e72c17f2d45f"),
  globe: u("1521295121783-8a321d551ad2"),
  signing: u("1450101499163-c8848c66ca85"),
  bus: u("1544620347-c4fd4a3d5957"),
  train: u("1592844002373-a55ecd7af140"),
  taxi: u("1556122071-e404eaedb77f"),
  travelPlanning: u("1503221043305-f7498f8b7888"),
  travelFlatlay: u("1488646953014-85cb44e25828"),
};

export const HERO_SLIDES = [
  { src: IMG.keralaHouseboat, alt: "A houseboat on the Kerala backwaters", label: "Kerala" },
  { src: IMG.taj, alt: "The Taj Mahal in Agra at sunrise", label: "Agra" },
  { src: IMG.dubai, alt: "The Dubai skyline with the Burj Khalifa", label: "Dubai" },
  { src: IMG.kashmir, alt: "Houseboats on Dal Lake beneath snow-capped mountains", label: "Kashmir" },
  { src: IMG.bali, alt: "A lakeside temple in Bali", label: "Bali" },
];

export const DESTINATION_TILES = [
  { title: "Kerala", href: "/packages?destination=Kerala", img: IMG.keralaBackwaters },
  { title: "Kashmir", href: "/packages?destination=Kashmir", img: IMG.kashmir },
  { title: "Rajasthan", href: "/packages?destination=Rajasthan", img: IMG.rajasthanFort },
  { title: "Goa", href: "/packages?destination=Goa", img: IMG.goa },
  { title: "Coorg & Mysore", href: "/packages?destination=Karnataka", img: IMG.coorg },
  { title: "Dubai", href: "/packages?destination=United+Arab+Emirates", img: IMG.dubai },
  { title: "Bali", href: "/packages?destination=Indonesia", img: IMG.bali },
  { title: "Istanbul", href: "/packages?destination=Turkey", img: IMG.istanbul },
  { title: "Makkah & Madinah", href: "/packages/umrah-hajj", img: IMG.makkah },
];
