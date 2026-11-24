"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { CalendarDays, Luggage, MessageSquareQuote, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import ReviewDialog from "@/components/account/ReviewDialog";
import VerifyBanner from "@/components/auth/VerifyBanner";
import { useAuth } from "@/components/auth/AuthProvider";
import CallbackButton from "@/components/callback/CallbackButton";
import Button from "@/components/ui/Button";
import Stars from "@/components/ui/Stars";
import { api } from "@/lib/api";
import { BOOKING_STATUS, longDate, travellers } from "@/lib/bookings";
import { formatPrice, SITE } from "@/lib/site";

const STATUS = BOOKING_STATUS;
const REVIEW_STATUS = { pending: "being checked by our team", approved: "published", hidden: "not published" };

export default function MyBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    try {
      setBookings(await api("/bookings/me"));
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading the list from the API on mount
    load();
  }, [load]);

  const replace = (updated) => setBookings((list) => list.map((b) => (b.id === updated.id ? updated : b)));

  if (error) {
    return (
      <div className="rounded-[2rem] bg-white p-10 text-center ring-1 ring-espresso/8">
        <p className="text-ink-muted">We could not load your bookings just now.</p>
        <Button type="button" variant="outline" className="mt-5" onClick={load}>
          Try again
        </Button>
      </div>
    );
  }

  if (!bookings) {
    return (
      <div className="space-y-5" aria-busy="true">
        {[0, 1].map((i) => (
          <div key={i} className="h-44 animate-pulse rounded-[2rem] bg-sand/60" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!user.is_verified && <VerifyBanner email={user.email} />}
      {bookings.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <p className="text-sm text-ink-muted">
            Requests are confirmed by our team over the phone. Questions? Call {SITE.mobiles[0]} and quote your reference.
          </p>
          {bookings.map((b) => (
            <BookingCard key={b.id} booking={b} onChange={replace} />
          ))}
        </>
      )}
    </div>
  );
}

function BookingCard({ booking: b, onChange }) {
  const status = STATUS[b.status] ?? STATUS.pending;
  const past = b.status === "cancelled" || b.status === "declined";
  return (
    <article className={`overflow-hidden rounded-[2rem] bg-white ring-1 ring-espresso/8 sm:flex ${past ? "opacity-75" : ""}`}>
      <Link href={`/packages/${b.package.slug}`} className="relative block h-44 shrink-0 bg-sand sm:h-auto sm:w-56">
        {b.package.image && <Image src={b.package.image} alt="" fill sizes="(min-width: 640px) 14rem, 100vw" className="object-cover" />}
      </Link>
      <div className="flex-1 p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">Ref {b.ref}</p>
            <h2 className="mt-1 text-2xl leading-tight sm:text-3xl">
              <Link href={`/packages/${b.package.slug}`} className="hover:text-terracotta">
                {b.package.title}
              </Link>
            </h2>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>{status.label}</span>
        </div>

        <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
          <Fact icon={CalendarDays} label="Starts">
            {longDate(b.start_date)} · {b.package.duration_days}D/{b.package.duration_nights}N
          </Fact>
          <Fact icon={Users} label="Travellers">
            {travellers(b)}
          </Fact>
          <Fact label="Estimate">
            {formatPrice(b.estimated_total, b.currency)}
            <span className="block text-xs text-ink-muted">adults; final price confirmed by us</span>
          </Fact>
        </dl>

        {b.special_requests && <p className="mt-4 text-sm text-ink-muted">Your requests: {b.special_requests}</p>}
        {b.admin_note && (
          <p className="mt-4 flex gap-2 rounded-xl bg-sand/50 px-4 py-3 text-sm">
            <MessageSquareQuote size={16} className="mt-0.5 shrink-0 text-brass" /> {b.admin_note}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-espresso/10 pt-4 text-xs text-ink-muted">
          <span>Requested {longDate(b.created_at)}</span>
          {b.can_cancel && <CancelButton booking={b} onCancelled={onChange} />}
          {b.can_review && <ReviewDialog booking={b} onDone={(review) => onChange({ ...b, can_review: false, review })} />}
          {b.review && (
            <span className="flex items-center gap-2">
              Your review <Stars value={b.review.rating} size={13} /> {REVIEW_STATUS[b.review.status]}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

function Fact({ icon: I, label, children }) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-ink-muted">
        {I && <I size={13} />} {label}
      </dt>
      <dd className="mt-1 font-medium">{children}</dd>
    </div>
  );
}

function CancelButton({ booking, onCancelled }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const cancel = async () => {
    setBusy(true);
    setError(null);
    try {
      onCancelled(await api(`/bookings/${booking.id}/cancel`, { method: "PATCH" }));
      setOpen(false);
    } catch (e) {
      setError(e.message || "Could not cancel. Please call us.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="text-sm font-semibold text-terracotta hover:underline">Cancel request</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-espresso/60 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[61] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-cream p-8 shadow-2xl">
          <Dialog.Title className="text-3xl">Cancel this request?</Dialog.Title>
          <Dialog.Description className="mt-3 text-ink-muted">
            {booking.package.title}, starting {longDate(booking.start_date)} (ref {booking.ref}). We will let our team know. This cannot be undone online, but you can send a new request any time.
          </Dialog.Description>
          {error && <p className="mt-4 text-sm text-terracotta">{error}</p>}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button type="button" onClick={cancel} disabled={busy} className="flex-1">
              {busy ? "Cancelling…" : "Yes, cancel it"}
            </Button>
            <Dialog.Close asChild>
              <Button type="button" variant="outline" className="flex-1">
                Keep it
              </Button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function EmptyState() {
  return (
    <div className="rounded-[2rem] bg-white p-12 text-center ring-1 ring-espresso/8">
      <Luggage size={44} strokeWidth={1.2} className="mx-auto text-brass" />
      <h2 className="mt-4 text-3xl">No booking requests yet</h2>
      <p className="mx-auto mt-3 max-w-md text-ink-muted">
        Choose a package and press &ldquo;Request Booking&rdquo;. Your requests will appear here with their status.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button href="/packages">Browse packages</Button>
        <CallbackButton variant="outline">Talk to us</CallbackButton>
      </div>
    </div>
  );
}
