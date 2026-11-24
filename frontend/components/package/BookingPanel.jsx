"use client";

import { CalendarCheck, PhoneCall, ShieldCheck, Star } from "lucide-react";
import { useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { useCallbackRequest } from "@/components/callback/CallbackProvider";
import Button from "@/components/ui/Button";
import { formatPrice, whatsappLink } from "@/lib/site";

import BookingDialog from "./BookingDialog";
import { durationLabel } from "./PackageCard";

export default function BookingPanel({ pkg }) {
  const { user, openAuth } = useAuth();
  const { openCallback } = useCallbackRequest();
  const [bookingOpen, setBookingOpen] = useState(false);
  const saving = pkg.original_price ? pkg.original_price - pkg.price : 0;
  const waText = `Hello Super Enterprises, I am interested in "${pkg.title}" (${durationLabel(pkg)}).`;

  // Booking needs an account; browsing and callbacks never do.
  const requestBooking = () => {
    if (user) return setBookingOpen(true);
    openAuth({
      mode: "signup",
      reason: `Create a free account (or sign in) to send a booking request for ${pkg.title}. You will stay on this page.`,
      onSuccess: () => setBookingOpen(true),
    });
  };

  return (
    <>
      <div id="book" className="scroll-mt-28 rounded-[2rem] bg-white p-7 shadow-[0_30px_60px_-35px_rgba(43,33,27,0.5)] ring-1 ring-espresso/8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-ink-muted">Starting from</p>
            {pkg.original_price && <p className="mt-2 text-ink-muted line-through">{formatPrice(pkg.original_price)}</p>}
            <p className="font-serif text-5xl leading-none">{formatPrice(pkg.price)}</p>
            <p className="mt-1 text-sm text-ink-muted">per adult · {durationLabel(pkg)}</p>
          </div>
          {saving > 0 && (
            <span className="rounded-full bg-olive/10 px-3 py-1 text-xs font-semibold text-olive">Save {formatPrice(saving)}</span>
          )}
        </div>

        {pkg.price_options?.length > 0 && (
          <dl className="mt-5 divide-y divide-espresso/8 rounded-2xl bg-sand/40 px-4 text-sm">
            {pkg.price_options.map((o, i) => (
              <div key={i} className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">{o.label}</dt>
                <dd className="shrink-0 font-semibold lining-nums">{formatPrice(o.price)}</dd>
              </div>
            ))}
          </dl>
        )}
        {pkg.min_travellers > 1 && (
          <p className="mt-3 text-xs text-ink-muted">Prices are for a minimum of {pkg.min_travellers} travellers booking together.</p>
        )}

        {pkg.rating_count > 0 && (
          <p className="mt-5 flex items-center gap-1.5 text-sm">
            <Star size={15} className="fill-brass text-brass" />
            <span className="font-semibold">{pkg.rating_avg.toFixed(1)}</span>
            <span className="text-ink-muted">· {pkg.rating_count} review{pkg.rating_count === 1 ? "" : "s"}</span>
          </p>
        )}

        <div className="mt-7 space-y-3">
          <Button type="button" onClick={requestBooking} className="w-full" size="lg">
            <CalendarCheck size={18} /> Request Booking
          </Button>
          <Button type="button" variant="outline" className="w-full" onClick={() => openCallback({ packageSlug: pkg.slug, title: pkg.title })}>
            <PhoneCall size={16} /> Request a callback
          </Button>
          <Button href={whatsappLink(waText)} variant="ghost" className="w-full" target="_blank" rel="noopener noreferrer">
            Ask on WhatsApp
          </Button>
        </div>

        <p className="mt-6 flex gap-2 border-t border-espresso/10 pt-5 text-xs text-ink-muted">
          <ShieldCheck size={16} className="shrink-0 text-olive" />
          No payment online. Send a booking request and our team confirms availability and the final price with you.
        </p>
      </div>

      {/* Mobile: persistent price bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-espresso/10 bg-cream/95 px-5 py-3 backdrop-blur lg:hidden">
        <div>
          <p className="font-serif text-2xl leading-none">{formatPrice(pkg.price)}</p>
          <p className="text-xs text-ink-muted">per adult</p>
        </div>
        <Button size="sm" type="button" onClick={requestBooking} className="mr-16">
          Request Booking
        </Button>
      </div>

      <BookingDialog open={bookingOpen} onOpenChange={setBookingOpen} pkg={pkg} />
    </>
  );
}
