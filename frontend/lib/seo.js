// Server-side SEO helpers. SITE_URL is the public address of the website
// (frontend/.env.local); the default suits local development.
import { SITE } from "./site";

export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** schema.org TravelAgency: the business itself (home page). */
export function agencyJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${SITE_URL}/#agency`,
    name: SITE.name,
    slogan: SITE.tagline,
    url: SITE_URL,
    telephone: SITE.primaryPhone,
    email: SITE.email,
    foundingDate: String(SITE.founded),
    founder: { "@type": "Person", name: SITE.founder.replace(/^Mr\.\s*/, "") },
    logo: `${SITE_URL}/icon.svg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${SITE.address[0]}, ${SITE.address[1]}`,
      addressLocality: "Udupi",
      postalCode: "576101",
      addressRegion: "Karnataka",
      addressCountry: "IN",
    },
  };
}

/**
 * schema.org TouristTrip for a package page. A rating is only included when it
 * comes from the approved reviews shown on the page, never from placeholder data.
 */
export function tripJsonLd(pkg, reviews) {
  const url = `${SITE_URL}/packages/${pkg.slug}`;
  const data = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: pkg.title,
    description: pkg.summary,
    url,
    image: pkg.images?.slice(0, 3),
    touristType: pkg.travel_styles,
    offers: { "@type": "Offer", price: pkg.price, priceCurrency: SITE.currency, url },
    provider: { "@type": "TravelAgency", "@id": `${SITE_URL}/#agency`, name: SITE.name, telephone: SITE.primaryPhone },
  };
  if (pkg.itinerary?.length) {
    data.itinerary = {
      "@type": "ItemList",
      itemListElement: pkg.itinerary.map((d) => ({ "@type": "ListItem", position: d.day, name: d.title })),
    };
  }
  if (reviews.length) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1),
      reviewCount: reviews.length,
      bestRating: 5,
    };
    data.review = reviews.slice(0, 5).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.author_name },
      reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
      reviewBody: r.comment,
      datePublished: r.created_at.slice(0, 10),
    }));
  }
  return data;
}
