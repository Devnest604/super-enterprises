/** A figure with an optional suffix, e.g. "35+". (It no longer counts up on scroll.) */
export default function CountUp({ to, suffix = "" }) {
  return (
    <span className="tabular-nums">
      {to}
      {suffix}
    </span>
  );
}
