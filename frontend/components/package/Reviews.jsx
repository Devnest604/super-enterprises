import Reveal from "@/components/motion/Reveal";
import Stars from "@/components/ui/Stars";

export const monthYear = (iso) => new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { month: "short", year: "numeric" });

/** Approved traveller reviews on a package page. Renders nothing until there are some. */
export default function Reviews({ reviews }) {
  if (!reviews.length) return null;
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  return (
    <section className="mt-16" id="reviews">
      <Reveal>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-4xl">Traveller reviews</h2>
          <p className="flex items-center gap-3 text-sm text-ink-muted">
            <Stars value={avg} size={18} />
            <span>
              <strong className="font-serif text-2xl text-espresso lining-nums">{avg.toFixed(1)}</strong> from {reviews.length} review{reviews.length === 1 ? "" : "s"}
            </span>
          </p>
        </div>
      </Reveal>
      <ul className="space-y-5">
        {reviews.map((r) => (
          <li key={r.id} className="rounded-3xl bg-white p-6 ring-1 ring-espresso/8 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Stars value={r.rating} />
              <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
                {r.author_name} · travelled {monthYear(r.travelled_on)}
              </p>
            </div>
            {r.title && <p className="mt-3 font-serif text-2xl leading-snug">{r.title}</p>}
            <p className="mt-2 whitespace-pre-line leading-relaxed text-ink-muted">{r.comment}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-ink-muted">Reviews come from travellers who booked this package with us, and are checked by our team before they appear.</p>
    </section>
  );
}
