import { ExternalLink, PenLine } from "lucide-react";

import Reveal, { Stagger, StaggerItem } from "@/components/motion/Reveal";
import Button from "@/components/ui/Button";
import Stars from "@/components/ui/Stars";
import { getGoogleReviews } from "@/lib/data";
import { SITE } from "@/lib/site";

function GoogleMark({ size = 22 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5Z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7Z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A11.9 11.9 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44Z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5Z" />
    </svg>
  );
}

/**
 * Real reviews from the agency's Google listing. With the Places API set up
 * (lib/data.js:getGoogleReviews) it shows the latest reviews live; otherwise it
 * shows the rating and sends visitors to read or write reviews on Google.
 */
export default async function GoogleReviews() {
  const live = await getGoogleReviews();
  const rating = live?.rating ?? SITE.google.rating;
  const count = live?.count ?? SITE.google.count;
  const url = live?.url ?? SITE.mapsUrl;
  const reviews = live?.reviews?.slice(0, 3) ?? [];

  return (
    <section className="py-20 sm:py-28">
      <div className="container-luxe">
        <Reveal className="flex flex-col items-start justify-between gap-8 rounded-[2rem] bg-white p-8 shadow-[0_1px_2px_rgba(43,33,27,0.05),0_24px_50px_-30px_rgba(43,33,27,0.4)] ring-1 ring-espresso/8 sm:p-10 md:flex-row md:items-center">
          <div className="flex items-center gap-6">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-cream ring-1 ring-espresso/10">
              <GoogleMark size={30} />
            </span>
            <div>
              <p className="eyebrow">Rated by our customers on Google</p>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-serif text-5xl leading-none">{rating.toFixed(1)}</span>
                <Stars value={rating} size={20} />
                <span className="text-ink-muted">from {count} reviews</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href={url} variant="outline" target="_blank" rel="noopener noreferrer">
              Read reviews on Google <ExternalLink size={16} />
            </Button>
            <Button href={live?.writeUrl ?? url} target="_blank" rel="noopener noreferrer">
              <PenLine size={16} /> Write a review
            </Button>
          </div>
        </Reveal>

        {reviews.length > 0 && (
          <Stagger className="mt-8 grid gap-6 md:grid-cols-3">
            {reviews.map((r) => (
              <StaggerItem key={r.author + r.when} className="flex h-full flex-col rounded-[1.75rem] bg-white/70 p-7 ring-1 ring-espresso/8">
                <Stars value={r.rating} size={15} />
                <p className="mt-4 line-clamp-6 flex-1 text-[0.97rem] leading-relaxed">{r.text}</p>
                <p className="mt-6 flex items-center justify-between gap-3 text-sm">
                  {r.authorUrl ? (
                    <a href={r.authorUrl} target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-terracotta">
                      {r.author}
                    </a>
                  ) : (
                    <span className="font-semibold">{r.author}</span>
                  )}
                  <span className="flex items-center gap-1.5 text-ink-muted">
                    <GoogleMark size={14} /> {r.when}
                  </span>
                </p>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
