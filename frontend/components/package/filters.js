// URL search params <-> backend API params for the packages listing.
// URL keeps short human-readable keys (price=15000-40000, days=5-8) so filtered
// views are shareable; toApiParams() expands them for GET /packages.

export const PRICE_OPTIONS = [
  { value: "", label: "Any budget" },
  { value: "0-15000", label: "Under ₹15,000" },
  { value: "15000-40000", label: "₹15,000 – ₹40,000" },
  { value: "40000-100000", label: "₹40,000 – ₹1,00,000" },
  { value: "100000-", label: "Above ₹1,00,000" },
];

export const DAYS_OPTIONS = [
  { value: "", label: "Any length" },
  { value: "1-4", label: "1 – 4 days" },
  { value: "5-8", label: "5 – 8 days" },
  { value: "9-20", label: "9 – 20 days" },
  { value: "21-", label: "21+ days" },
];

export const RATING_OPTIONS = [
  { value: "", label: "Any rating" },
  { value: "4", label: "4.0 and above" },
  { value: "4.5", label: "4.5 and above" },
];

export const SORT_OPTIONS = [
  { value: "popular", label: "Most popular" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "duration", label: "Shortest first" },
  { value: "rating", label: "Top rated" },
];

export const FILTER_KEYS = ["q", "category", "destination", "price", "days", "rating", "sort", "page"];

const first = (v) => (Array.isArray(v) ? v[0] : v);

function range(value) {
  const [lo, hi] = String(value ?? "").split("-");
  return [lo ? Number(lo) : undefined, hi ? Number(hi) : undefined];
}

/** `search` is Next's resolved searchParams object; `category` is fixed by the route, if any. */
export function toApiParams(search, category) {
  const s = Object.fromEntries(FILTER_KEYS.map((k) => [k, first(search?.[k]) ?? ""]));
  const [minPrice, maxPrice] = range(s.price);
  const [minDays, maxDays] = range(s.days);
  const sort = SORT_OPTIONS.some((o) => o.value === s.sort) ? s.sort : "popular";
  const page = Math.max(1, Number.parseInt(s.page, 10) || 1);
  return {
    q: s.q.slice(0, 80) || undefined,
    category: category ?? (["umrah-hajj", "india", "international"].includes(s.category) ? s.category : undefined),
    destination: s.destination || undefined,
    min_price: minPrice,
    max_price: maxPrice,
    min_days: minDays,
    max_days: maxDays,
    min_rating: s.rating ? Number(s.rating) : undefined,
    sort,
    page,
    page_size: 9,
  };
}
