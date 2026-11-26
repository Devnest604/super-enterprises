"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Mail, MessageSquareQuote, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import CaseList from "@/components/admin/CaseList";
import { Badge, FilterPills } from "@/components/admin/ui";
import { inputClass } from "@/components/forms/fields";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";
import { BOOKING_STATUS, longDate, travellers } from "@/lib/bookings";
import { formatPrice } from "@/lib/site";

const NEXT = { pending: ["confirmed", "declined", "cancelled"], confirmed: ["cancelled"] };
const ACTION_LABEL = { confirmed: "Confirm", declined: "Decline", cancelled: "Cancel booking" };
const STATUS_FILTERS = [
  ["", "Any request"],
  ["pending", "Awaiting answer"],
  ["confirmed", "Confirmed"],
  ["declined", "Declined"],
  ["cancelled", "Cancelled"],
];

export default function AdminBookings() {
  const [status, setStatus] = useState("");
  return (
    <CaseList
      kind="bookings"
      path="/admin/bookings"
      params={{ status }}
      extraFilters={(filter) => (
        <FilterPills label="Request" value={status} onChange={filter(setStatus)} options={STATUS_FILTERS} />
      )}
      searchPlaceholder="Ref, name, phone or package"
      empty="No booking requests here."
      summary={(b) => ({
        title: b.package.title,
        subtitle: `${b.ref} · starts ${longDate(b.start_date)}`,
        badge: <Badge className={BOOKING_STATUS[b.status].className}>{BOOKING_STATUS[b.status].short}</Badge>,
      })}
      details={(b, replace) => <BookingDetails booking={b} onChange={replace} />}
    />
  );
}

function BookingDetails({ booking: b, onChange }) {
  return (
    <div className="text-sm">
      <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-4">
        <p>
          <span className="text-slate-500">Starts </span>
          {longDate(b.start_date)} ({b.package.duration_days}D/{b.package.duration_nights}N)
        </p>
        <p>
          <span className="text-slate-500">Travellers </span>
          {travellers(b)}
        </p>
        <p>
          <span className="text-slate-500">Estimate </span>
          <span className="tabular-nums">{formatPrice(b.estimated_total, b.currency)}</span>
        </p>
        <p className="flex flex-wrap gap-x-3">
          <a
            href={`mailto:${b.email}?subject=${encodeURIComponent(`Your booking ${b.ref}`)}`}
            className="inline-flex items-center gap-1.5 text-blue-700 hover:underline"
          >
            <Mail size={14} /> {b.email}
          </a>
          <Link
            href={`/admin/customers?phone=${encodeURIComponent(b.phone)}`}
            className="text-blue-700 hover:underline"
          >
            Customer history
          </Link>
        </p>
      </div>
      {b.special_requests && <p className="mt-2 text-slate-700">Requests: {b.special_requests}</p>}
      {b.admin_note && (
        <p className="mt-3 flex gap-2 rounded-lg bg-slate-100 px-3 py-2">
          <MessageSquareQuote size={16} className="mt-0.5 shrink-0 text-slate-500" /> Note the customer sees:{" "}
          {b.admin_note}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {(NEXT[b.status] ?? []).map((s) => (
          <UpdateDialog key={s} booking={b} target={s} onDone={onChange} />
        ))}
        <UpdateDialog booking={b} target={null} onDone={onChange} />
      </div>
    </div>
  );
}

/** Confirm / decline / cancel (emails the customer), or edit the note only (`target` null). */
function UpdateDialog({ booking, target, onDone }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(booking.admin_note ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const body = target ? { status: target, admin_note: note } : { admin_note: note };
      onDone(await api(`/admin/bookings/${booking.id}`, { method: "PATCH", body }));
      setOpen(false);
    } catch (e) {
      setError(e.message || "Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const title = target ? `${ACTION_LABEL[target]} ${booking.ref}?` : `Note for ${booking.ref}`;
  const trigger = target ? ACTION_LABEL[target] : booking.admin_note ? "Edit note" : "Add note";

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setNote(booking.admin_note ?? "");
      }}
    >
      <Dialog.Trigger asChild>
        <Button type="button" size="sm" variant={target === "confirmed" ? "primary" : target ? "outline" : "ghost"}>
          {trigger}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-slate-900/50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[61] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-xl">
          <Dialog.Title className="text-xl">{title}</Dialog.Title>
          <Dialog.Description className="mt-3 text-sm text-ink-muted">
            {target
              ? `${booking.name} will get an email saying the booking is ${target}, with your note below.`
              : "The customer sees this note in My bookings. Changing only the note sends no email."}
          </Dialog.Description>
          <label className="mt-5 block text-sm font-medium">
            Note to the customer {target && <span className="font-normal text-ink-muted">(optional)</span>}
            <textarea
              rows={4}
              maxLength={1000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className={inputClass}
              placeholder={
                target === "declined"
                  ? "e.g. Fully booked on these dates; 14 Dec is available."
                  : "e.g. Hotel confirmed; we will call about payment."
              }
            />
          </label>
          {error && <p className="mt-3 text-sm text-terracotta">{error}</p>}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button type="button" onClick={save} disabled={busy} className="flex-1">
              {busy ? "Saving…" : target ? `${ACTION_LABEL[target]} and email` : "Save note"}
            </Button>
            <Dialog.Close asChild>
              <Button type="button" variant="outline" className="flex-1">
                Back
              </Button>
            </Dialog.Close>
          </div>
          <Dialog.Close
            className="absolute right-4 top-4 rounded-full p-2 text-ink-muted transition hover:bg-sand hover:text-espresso"
            aria-label="Close"
          >
            <X size={18} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
