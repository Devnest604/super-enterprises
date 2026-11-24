"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck, CheckCircle2, MailWarning, Minus, Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { useAuth } from "@/components/auth/AuthProvider";
import { Field, inputClass } from "@/components/forms/fields";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/site";
import { istDate, loadTrip } from "@/lib/trip";

import { durationLabel } from "./PackageCard";

export { istDate };

/** Start from the date and travellers chosen in the home page search, when they still fit. */
function tripDefaults() {
  const t = loadTrip();
  const okDate = typeof t.date === "string" && t.date >= istDate(1) && t.date <= istDate(730);
  const n = (v, min, max, fallback) => (Number.isInteger(v) && v >= min && v <= max ? v : fallback);
  return { start_date: okDate ? t.date : "", adults: n(t.adults, 1, 20, 2), children: n(t.children, 0, 10, 0), special_requests: "" };
}

/** "Request Booking" dialog: email check → form → confirmation. */
export default function BookingDialog({ open, onOpenChange, pkg }) {
  const { user } = useAuth();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-espresso/60 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[61] max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-cream p-7 shadow-2xl sm:p-9">
          {open && user && (user.is_verified ? <BookingForm pkg={pkg} /> : <VerifyFirst email={user.email} />)}
          <Dialog.Close className="absolute right-4 top-4 rounded-full p-2 text-ink-muted transition hover:bg-sand hover:text-espresso" aria-label="Close">
            <X size={18} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function VerifyFirst({ email }) {
  const { reload } = useAuth();
  const [state, setState] = useState("idle");

  const resend = async () => {
    setState("sending");
    try {
      await api("/auth/resend-verification", { method: "POST" });
      setState("sent");
    } catch (e) {
      setState(e.status === 429 ? "limited" : "error");
    }
  };

  const check = async () => {
    setState("checking");
    const me = await reload();
    // If verified, the dialog re-renders with the form; otherwise say so.
    if (!me?.is_verified) setState("still");
  };

  return (
    <div>
      <MailWarning className="text-brass" size={40} strokeWidth={1.4} />
      <Dialog.Title className="mt-4 text-3xl">Confirm your email first</Dialog.Title>
      <Dialog.Description className="mt-3 text-ink-muted">
        We sent a confirmation link to <strong className="text-espresso">{email}</strong>. Open it (in this browser or on your phone), then come back here — your package stays open.
      </Dialog.Description>
      {state === "still" && <p className="mt-4 text-sm text-terracotta">Your email is not confirmed yet. Please open the link in the email first.</p>}
      {state === "sent" && <p className="mt-4 text-sm text-olive">A new link is on its way.</p>}
      {state === "limited" && <p className="mt-4 text-sm text-terracotta">Please wait a minute before asking for another link.</p>}
      {state === "error" && <p className="mt-4 text-sm text-terracotta">Could not send the email. Please try again.</p>}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Button type="button" onClick={check} disabled={state === "checking"} className="flex-1">
          {state === "checking" ? "Checking…" : "I have confirmed it"}
        </Button>
        <Button type="button" variant="outline" onClick={resend} disabled={state === "sending" || state === "sent"} className="flex-1">
          {state === "sending" ? "Sending…" : "Resend the link"}
        </Button>
      </div>
    </div>
  );
}

function schemaFor(pkg) {
  const max = pkg.max_group_size;
  return z
    .object({
      start_date: z
        .string()
        .min(1, "Choose a start date")
        .refine((d) => d >= istDate(1), "Choose a date from tomorrow onwards")
        .refine((d) => d <= istDate(730), "Choose a date within the next two years"),
      adults: z.number().int().min(1).max(20),
      children: z.number().int().min(0).max(10),
      special_requests: z.string().max(1500, "Please keep this under 1500 characters").optional(),
    })
    .refine((v) => !max || v.adults + v.children <= max, { path: ["adults"], message: `Up to ${max} travellers per booking` });
}

function BookingForm({ pkg }) {
  const { user } = useAuth();
  const [schema] = useState(() => schemaFor(pkg));
  const [done, setDone] = useState(null);
  const [serverError, setServerError] = useState(null);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: tripDefaults() });
  const adults = useWatch({ control, name: "adults" });

  const submit = async (values) => {
    setServerError(null);
    try {
      setDone(await api("/bookings", { method: "POST", body: { ...values, package_slug: pkg.slug } }));
    } catch (e) {
      setServerError(e.status === 429 && !e.detail ? "Too many requests. Please try again in a minute." : e.message || "Something went wrong. Please call us.");
    }
  };

  if (done) {
    return (
      <div className="py-4 text-center">
        <CheckCircle2 className="mx-auto text-olive" size={48} strokeWidth={1.4} />
        <Dialog.Title className="mt-4 text-3xl">Request sent</Dialog.Title>
        <Dialog.Description className="mx-auto mt-3 max-w-sm text-ink-muted">
          Our team will call you on <strong className="text-espresso">{user.phone}</strong> to confirm availability and the final price. We have emailed you a copy.
        </Dialog.Description>
        <p className="mt-6 inline-block rounded-full bg-sand px-5 py-2 text-sm">
          Reference <strong className="tracking-wider">{done.ref}</strong>
        </p>
        <div className="mt-7">
          <Button href="/account/bookings">View my bookings</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <span className="eyebrow inline-flex items-center gap-2">
        <CalendarCheck size={14} /> Request booking
      </span>
      <Dialog.Title className="mt-3 text-3xl leading-tight">{pkg.title}</Dialog.Title>
      <Dialog.Description className="mt-2 text-[0.95rem] text-ink-muted">
        {durationLabel(pkg)} · {formatPrice(pkg.price)} per adult. No payment now — we confirm everything with you first.
      </Dialog.Description>

      <div className="mt-7 space-y-5">
        <Field label="Preferred start date" error={errors.start_date?.message}>
          <input type="date" min={istDate(1)} max={istDate(730)} className={inputClass} {...register("start_date")} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Controller name="adults" control={control} render={({ field }) => <Stepper label="Adults" hint="12+ years" min={1} max={20} {...field} />} />
          <Controller name="children" control={control} render={({ field }) => <Stepper label="Children" hint="Under 12" min={0} max={10} {...field} />} />
        </div>
        {errors.adults && <p className="-mt-2 text-xs text-terracotta">{errors.adults.message}</p>}

        <Field label="Special requests (optional)" error={errors.special_requests?.message}>
          <textarea rows={3} className={inputClass} placeholder="Room preferences, dietary needs, wheelchair assistance…" {...register("special_requests")} />
        </Field>
      </div>

      <div className="mt-6 flex items-end justify-between gap-4 rounded-2xl bg-sand/60 px-5 py-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">Estimate</p>
          <p className="font-serif text-3xl leading-tight lining-nums">{formatPrice(pkg.price * (adults || 0))}</p>
        </div>
        <p className="max-w-[12rem] text-right text-xs text-ink-muted">For adults. Children&rsquo;s prices and the final total are confirmed by our team.</p>
      </div>

      <p className="mt-4 text-xs text-ink-muted">
        We will contact you at {user.phone} and {user.email}.{" "}
        <Link href="/account" className="font-semibold text-terracotta hover:underline">
          Change
        </Link>
      </p>

      {serverError && <p className="mt-4 text-sm text-terracotta">{serverError}</p>}
      <Button type="submit" size="lg" className="mt-6 w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send booking request"}
      </Button>
    </form>
  );
}

function Stepper({ label, hint, min, max, value, onChange, name }) {
  const btn = "flex h-10 w-10 items-center justify-center rounded-full border border-espresso/15 transition hover:border-terracotta hover:text-terracotta disabled:opacity-35 disabled:hover:border-espresso/15 disabled:hover:text-current";
  return (
    <div className="rounded-xl border border-espresso/15 bg-white/80 px-4 py-3">
      <p className="text-sm font-medium" id={`${name}-label`}>
        {label} <span className="font-normal text-ink-muted">· {hint}</span>
      </p>
      <div className="mt-2 flex items-center justify-between" role="group" aria-labelledby={`${name}-label`}>
        <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Fewer ${label.toLowerCase()}`}>
          <Minus size={16} />
        </button>
        <span className="font-serif text-2xl lining-nums tabular-nums" aria-live="polite">
          {value}
        </span>
        <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`More ${label.toLowerCase()}`}>
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
