// Placeholder photography (Unsplash licence) for non-package imagery, until the
// agency supplies its own. Package photos live in the database.
const u = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=2000&q=80`;

export const IMG = {
  madinah: u("1591604129939-f1efa4d9f7fa"),
  kaaba: u("1564769625905-50e93615e769"),
  makkah: u("1565552645632-d725f8bfc19a"),
  makkahHotels: u("1580418827493-f2b22c0a76cb"),
  quran: u("1542816417-0983c9c9ad53"),
  keralaHouseboat: u("1602216056096-3b40cc0c9944"),
  keralaBackwaters: u("1593693397690-362cb9666fc2"),
  kashmir: u("1595815771614-ade9d652a65d"),
  himalaya: u("1544735716-392fe2489ffa"),
  peaks: u("1506905925346-21bda4d32df4"),
  jaipur: u("1477587458883-47145ed94245"),
  rajasthanFort: u("1599661046289-e31897846e41"),
  tajArch: u("1548013146-72479768bada"),
  taj: u("1524492412937-b28074a5d7da"),
  goa: u("1512343879784-a960bf40e7f2"),
  goaHuts: u("1587922546307-776227941871"),
  beach: u("1507525428034-b723cf961d3e"),
  coorg: u("1609920658906-8223bd289001"),
};

export const HERO_SLIDES = [
  { src: IMG.madinah, alt: "Masjid an-Nabawi in Madinah at dusk", label: "Madinah" },
  { src: IMG.keralaHouseboat, alt: "A houseboat on the Kerala backwaters", label: "Kerala" },
  { src: IMG.kashmir, alt: "Houseboats on Dal Lake beneath snow-capped mountains", label: "Kashmir" },
  { src: IMG.jaipur, alt: "Hawa Mahal in Jaipur", label: "Rajasthan" },
];

export const DESTINATION_TILES = [
  { title: "Makkah & Madinah", href: "/packages/umrah-hajj", img: IMG.makkah },
  { title: "Kerala", href: "/packages?destination=Kerala", img: IMG.keralaBackwaters },
  { title: "Kashmir", href: "/packages?destination=Kashmir", img: IMG.kashmir },
  { title: "Rajasthan", href: "/packages?destination=Rajasthan", img: IMG.rajasthanFort },
  { title: "Goa", href: "/packages?destination=Goa", img: IMG.goa },
  { title: "Coorg & Mysore", href: "/packages?destination=Karnataka", img: IMG.coorg },
];
