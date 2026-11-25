"use client";

import { ChevronRight, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

// Closing the strip hides this version of the offer in this browser; a new or
// edited offer (new updated_at) shows again.
const KEY = "se:offer-dismissed";

const TONES = {
  terracotta: "bg-terracotta text-cream",
  olive: "bg-olive text-cream",
  espresso: "bg-espresso text-cream",
};

const endsLabel = (iso) =>
  new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    timeZone: "Asia/Kolkata",
  });

/**
 * The seasonal offer strip above the header. It is 2.5rem tall and sets
 * --offer-h while shown, which Header.jsx uses to sit just below it until the
 * page scrolls.
 */
export default function OfferStrip({ offer }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading localStorage after hydration
    if (offer && localStorage.getItem(KEY) === offer.updated_at) setHidden(true);
  }, [offer]);

  if (!offer || hidden) return null;

  const close = () => {
    localStorage.setItem(KEY, offer.updated_at);
    setHidden(true);
  };
  const external = /^https:\/\//.test(offer.link_url);
  const text = (
    <>
      <Sparkles size={14} className="shrink-0 opacity-90" aria-hidden="true" />
      <span className="truncate">{offer.message}</span>
      {offer.ends_on && (
        <span className="hidden shrink-0 opacity-85 md:inline">· until {endsLabel(offer.ends_on)}</span>
      )}
      {offer.link_url && (
        <span className="ml-1 inline-flex shrink-0 items-center font-semibold underline decoration-cream/50 underline-offset-4 transition group-hover:decoration-cream">
          {offer.link_label}
          <ChevronRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      )}
    </>
  );
  const textClass = "group flex min-w-0 items-center justify-center gap-2";

  return (
    <div
      role="region"
      aria-label="Current offer"
      className={`relative z-50 h-10 text-sm ${TONES[offer.tone] ?? TONES.terracotta}`}
    >
      <style>{":root{--offer-h:2.5rem}"}</style>
      <div className="container-luxe flex h-full items-center justify-center pr-12">
        {offer.link_url ? (
          <Link
            href={offer.link_url}
            className={textClass}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {text}
          </Link>
        ) : (
          <p className={textClass}>{text}</p>
        )}
      </div>
      <button
        type="button"
        onClick={close}
        aria-label="Close the offer"
        className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full transition hover:bg-cream/15"
      >
        <X size={16} />
      </button>
    </div>
  );
}
