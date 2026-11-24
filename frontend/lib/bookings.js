// Shared by My bookings and the admin dashboard.

export const BOOKING_STATUS = {
  pending: { label: "Awaiting confirmation", short: "Pending", className: "bg-brass/15 text-espresso" },
  confirmed: { label: "Confirmed", short: "Confirmed", className: "bg-olive/15 text-olive" },
  cancelled: { label: "Cancelled", short: "Cancelled", className: "bg-espresso/10 text-ink-muted" },
  declined: { label: "Not available", short: "Declined", className: "bg-terracotta/10 text-terracotta-deep" },
};

/** "24 Nov 2026" from an ISO date or datetime, without timezone shifts. */
export const longDate = (iso) =>
  new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const travellers = (b) =>
  [`${b.adults} adult${b.adults === 1 ? "" : "s"}`, b.children ? `${b.children} ${b.children === 1 ? "child" : "children"}` : null]
    .filter(Boolean)
    .join(", ");
