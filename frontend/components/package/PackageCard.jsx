import { Clock, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import CallbackButton from "@/components/callback/CallbackButton";
import { formatPrice } from "@/lib/site";

export function durationLabel(p) {
  return `${p.duration_days}D / ${p.duration_nights}N`;
}

export default function PackageCard({ pkg, priority = false }) {
  const href = `/packages/${pkg.slug}`;
  const saving = pkg.original_price ? pkg.original_price - pkg.price : 0;
  const cities = pkg.cities ?? [];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white/70 shadow-[0_1px_2px_rgba(43,33,27,0.05),0_12px_30px_-22px_rgba(43,33,27,0.35)] ring-1 ring-espresso/8 transition-all duration-700 ease-luxe hover:-translate-y-1 hover:bg-white hover:shadow-[0_2px_4px_rgba(43,33,27,0.06),0_34px_60px_-30px_rgba(43,33,27,0.5)]">
      <Link href={href} className="relative block aspect-[16/11] overflow-hidden" tabIndex={-1} aria-hidden="true">
        {pkg.images?.[0] ? (
          <Image
            src={pkg.images[0]}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-[1.6s] ease-luxe group-hover:scale-110"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-sand to-terracotta/40" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/70 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-cream/95 px-2.5 py-1 text-xs font-semibold text-espresso">
          <Clock size={13} /> {durationLabel(pkg)}
        </span>
        {saving > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-terracotta px-2.5 py-1 text-xs font-semibold text-cream">
            Save {formatPrice(saving)}
          </span>
        )}
        {pkg.rating_count > 0 && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 text-sm font-semibold text-cream">
            <Star size={14} className="fill-brass text-brass" /> {pkg.rating_avg.toFixed(1)}
            <span className="font-normal text-cream/90">({pkg.rating_count})</span>
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-olive">
          <MapPin size={13} /> {pkg.destination}
        </p>
        <h3 className="mt-1.5 text-[1.45rem] leading-tight">
          <Link href={href} className="transition-colors hover:text-terracotta">
            {pkg.title}
          </Link>
        </h3>
        {cities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {cities.slice(0, 3).map((c) => (
              <span key={c} className="rounded-full bg-sand/70 px-2.5 py-0.5 text-xs text-ink-muted">
                {c}
              </span>
            ))}
            {cities.length > 3 && (
              <span className="rounded-full bg-sand/70 px-2.5 py-0.5 text-xs text-ink-muted">+{cities.length - 3}</span>
            )}
          </div>
        )}

        {/* Spacer: keeps the price row at the bottom, at least 1.25rem below the content. */}
        <div className="min-h-5 flex-1" aria-hidden="true" />
        <div className="flex items-end justify-between gap-3 border-t border-espresso/8 pt-4">
          <div>
            {pkg.original_price && (
              <p className="text-sm text-ink-muted line-through">{formatPrice(pkg.original_price)}</p>
            )}
            <p className="font-serif text-[1.65rem] leading-none text-espresso">{formatPrice(pkg.price)}</p>
            <p className="mt-1 text-xs text-ink-muted">per adult</p>
          </div>
          <CallbackButton size="sm" variant="outline" packageSlug={pkg.slug} title={pkg.title}>
            Callback
          </CallbackButton>
        </div>
      </div>
    </article>
  );
}
