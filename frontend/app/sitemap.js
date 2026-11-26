import { getPackageSlugs, getServices } from "@/lib/data";
import { SITE_URL } from "@/lib/seo";

const STATIC = [
  ["", 1, "weekly"],
  ["/packages", 0.9, "daily"],
  ["/packages/umrah-hajj", 0.9, "daily"],
  ["/packages/india", 0.9, "daily"],
  ["/packages/international", 0.9, "daily"],
  ["/services", 0.8, "monthly"],
  ["/currency-exchange", 0.7, "daily"],
  ["/plan-my-trip", 0.8, "monthly"],
  ["/guides", 0.7, "daily"],
  ["/about", 0.6, "yearly"],
  ["/contact", 0.7, "yearly"],
  ["/privacy", 0.2, "yearly"],
  ["/terms", 0.2, "yearly"],
];

export default async function sitemap() {
  const [slugs, services] = await Promise.all([getPackageSlugs(), getServices()]);
  return [
    ...STATIC.map(([path, priority, changeFrequency]) => ({ url: `${SITE_URL}${path}`, priority, changeFrequency })),
    ...slugs.map((slug) => ({ url: `${SITE_URL}/packages/${slug}`, priority: 0.8, changeFrequency: "weekly" })),
    ...services.map((s) => ({ url: `${SITE_URL}/services/${s.slug}`, priority: 0.7, changeFrequency: "monthly" })),
  ];
}
