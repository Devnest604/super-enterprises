"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Mail, MessageSquareQuote, Phone, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useState } from "react";

import { Badge, dateTime, FilterPills, ListState, Pager, SearchBox, useAdminData } from "@/components/admin/ui";
import { inputClass } from "@/components/forms/fields";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";
import { BOOKING_STATUS, longDate, travellers } from "@/lib/bookings";
import { formatPrice } from "@/lib/site";

const FILTERS = [["pending", "To confirm"], ["confirmed", "Confirmed"], ["declined", "Declined"], ["cancelled", "Cancelled"], ["", "All"]];
// Mirrors TRANSITIONS in backend/app/routers/admin.py.
const NEXT = { pending: ["confirmed", "declined", "cancelled"], confirmed: ["cancelled"] };
const ACTION_LABEL = { confirmed: "Confirm", declined: "Decline", cancelled: "Cancel booking" };

export default function Page() {
  return (
    <Suspense>
      <AdminBookings />
    </Suspense>
  );
}

function AdminBookings() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = params.get("status") ?? "pending";
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, stale, reload, setData } = useAdminData("/admin/bookings", { status, q, page });

  const setStatus = (v) => {
    setPage(1);
    router.replace(`${pathname}?status=${v}`, { scroll: false });
  };
  const onSearch = useCallback((v) => {
    setQ(v);
    setPage(1);
  }, []);
  const replace = (updated) => setData((d) => ({ ...d, items: d.items.map((b) => (b.id === updated.id ? updated : b)) }));

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterPills label="Status" value={status} onChange={setStatus} options={FILTERS} />
        <SearchBox placeholder="Ref, name, phone or package" onSearch={onSearch} />
      </div>
      <ListState data={data} error={error} reload={reload} empty={q ? "No bookings match your search." : "No bookings here."}>
        {data && (
          <div className={`space-y-4 transition-opacity ${stale ? "opacity-50" : ""}`}>
            {data.items.map((b) => (
              <BookingRow key={b.id} booking={b} onChange={replace} />
            ))}
            <Pager page={data.page} pageSize={data.page_size} total={data.total} onPage={setPage} />
          </div>
        )}
      </ListState>
    </div>
  );
}

function BookingRow({ booking: b, onChange }) {
  const status = BOOKING_STATUS[b.status];
  return (
    <article className="rounded-[1.5rem] bg-white p-5 ring-1 ring-espresso/8 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            {b.ref} · requested {dateTime(b.created_at)}
          </p>
          <h2 className="mt-1 text-2xl leading-tight">{b.package.title}</h2>
        </div>
        <Badge className={status.className}>{status.short}</Badge>
      </div>

      <div className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <p>
          <span className="text-ink-muted">Starts </span>
          {longDate(b.start_date)} ({b.package.duration_days}D/{b.package.duration_nights}N)
        </p>
        <p>
          <span className="text-ink-muted">Travellers </span>
          {travellers(b)}
        </p>
        <p>
          <span className="text-ink-muted">Estimate </span>
          <span className="lining-nums">{formatPrice(b.estimated_total, b.currency)}</span>
        </p>
        <p className="font-medium">{b.name}</p>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <a href={`tel:${b.phone}`} className="flex items-center gap-1.5 text-terracotta hover:underline">
          <Phone size={14} /> {b.phone}
        </a>
        <a href={`mailto:${b.email}?subject=${encodeURIComponent(`Your booking ${b.ref}`)}`} className="flex items-center gap-1.5 text-terracotta hover:underline">
          <Mail size={14} /> {b.email}
        </a>
      </div>

      {b.special_requests && <p className="mt-3 text-sm text-ink-muted">Requests: {b.special_requests}</p>}
      {b.admin_note && (
        <p className="mt-3 flex gap-2 rounded-xl bg-sand/50 px-4 py-2.5 text-sm">
          <MessageSquareQuote size={16} className="mt-0.5 shrink-0 text-brass" /> {b.admin_note}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2 border-t border-espresso/10 pt-4">
        {(NEXT[b.status] ?? []).map((s) => (
          <UpdateDialog key={s} booking={b} target={s} onDone={onChange} />
        ))}
        <UpdateDialog booking={b} target={null} onDone={onChange} />
      </div>
    </article>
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
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-espresso/60 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[61] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-cream p-8 shadow-2xl">
          <Dialog.Title className="text-3xl">{title}</Dialog.Title>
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
              placeholder={target === "declined" ? "e.g. Fully booked on these dates; 14 Dec is available." : "e.g. Hotel confirmed; we will call about payment."}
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
          <Dialog.Close className="absolute right-4 top-4 rounded-full p-2 text-ink-muted transition hover:bg-sand hover:text-espresso" aria-label="Close">
            <X size={18} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
