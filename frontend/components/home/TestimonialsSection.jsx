import { getFeaturedReviews } from "@/lib/data";
import { TESTIMONIALS } from "@/lib/testimonials";

import Testimonials from "./Testimonials";

/**
 * Real words only: reviews an admin featured (Admin → Reviews), then any
 * testimonials the agency supplied in lib/testimonials.js. Hidden while both are empty.
 */
export default async function TestimonialsSection() {
  const featured = await getFeaturedReviews();
  const items = [
    ...featured.map((r) => ({ key: r.id, quote: r.comment, name: r.author_name, trip: r.package_title })),
    ...TESTIMONIALS.map((t, n) => ({ key: `t${n}`, ...t })),
  ];
  return <Testimonials items={items} />;
}
