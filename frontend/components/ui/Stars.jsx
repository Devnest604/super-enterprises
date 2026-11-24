import { Star } from "lucide-react";

/** Read-only star rating. */
export default function Stars({ value, size = 16, className = "" }) {
  return (
    <span className={`inline-flex gap-0.5 ${className}`} role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} aria-hidden="true" className={n <= Math.round(value) ? "fill-brass text-brass" : "text-espresso/20"} />
      ))}
    </span>
  );
}
