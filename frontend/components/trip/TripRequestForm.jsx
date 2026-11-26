"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Briefcase, CheckCircle2, Compass, MessageCircle, UsersRound } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { errorMessage, Field, Honeypot, inputClass } from "@/components/forms/fields";
import Stepper from "@/components/forms/Stepper";
import { EASE } from "@/components/motion/Reveal";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";
import { whatsappLink } from "@/lib/site";
import { istDate } from "@/lib/trip";

export const TRIP_TYPES = [
  {
    id: "custom",
    label: "Custom trip",
    icon: Compass,
    blurb: "Your own itinerary for a family, couple or solo traveller.",
  },
  {
    id: "group",
    label: "Group trip",
    icon: UsersRound,
    blurb: "Six or more travelling together: family, friends, school or club.",
  },
  {
    id: "business",
    label: "Business trip",
    icon: Briefcase,
    blurb: "Meetings, conferences and incentive trips for your company.",
  },
];

const GROUP_KINDS = [
  "Family and friends",
  "School or college",
  "Office or team outing",
  "Religious group",
  "Club or association",
  "Other",
];
const BUSINESS_KINDS = ["Meetings", "Conference or exhibition", "Incentive trip", "Training", "Other"];
const BUDGETS = ["Under ₹25,000", "₹25,000 – ₹75,000", "₹75,000 – ₹1,50,000", "Above ₹1,50,000", "Not sure yet"];
const HOTELS = ["3 star", "4 star", "5 star", "Homestay or boutique", "No preference"];
const NEEDS = [
  "Flights",
  "Hotels",
  "Visa",
  "Transfers and car",
  "Sightseeing",
  "Travel insurance",
  "Foreign currency",
  "Meeting venue",
];
const INTERESTS = [
  "Beaches",
  "Hills and mountains",
  "Culture and heritage",
  "Food",
  "Adventure",
  "Shopping",
  "Wildlife",
  "Pilgrimage",
  "Relaxing",
];
const CONTACT_METHODS = ["Phone", "WhatsApp", "Email"];
// Adults to start with for each trip type (a group is 6 or more).
const START_ADULTS = { custom: 1, group: 6, business: 2 };

const schema = z
  .object({
    trip_type: z.enum(["custom", "group", "business"]),
    destinations: z.string().trim().min(2, "Tell us where you would like to go").max(200),
    departure_city: z.string().trim().max(80),
    start_date: z.string(),
    flexible_dates: z.boolean(),
    nights: z.union([z.literal(""), z.coerce.number().int().min(1, "At least 1 night").max(90, "Up to 90 nights")]),
    adults: z.number({ error: "Enter the number of adults" }).int().min(1, "At least 1 adult"),
    children: z.number({ error: "Enter the number of children" }).int().min(0),
    group_kind: z.string().max(60),
    company: z.string().trim().max(120),
    budget: z.string(),
    hotel: z.string(),
    needs: z.array(z.string()),
    interests: z.array(z.string()),
    name: z.string().trim().min(2, "Please enter your name").max(80),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number"),
    email: z.union([z.literal(""), z.email("Enter a valid email")]),
    preferred_contact: z.enum(CONTACT_METHODS),
    message: z.string().trim().max(3000),
    website: z.string().max(0).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.trip_type === "business" && !v.company)
      ctx.addIssue({ code: "custom", path: ["company"], message: "Add your company name" });
    if (v.trip_type === "group" && v.adults + v.children < 6)
      ctx.addIssue({ code: "custom", path: ["adults"], message: "Group trips are for 6 or more travellers" });
    if (v.start_date && (v.start_date < istDate(1) || v.start_date > istDate(730)))
      ctx.addIssue({
        code: "custom",
        path: ["start_date"],
        message: "Choose a date from tomorrow up to two years ahead",
      });
  });

const DEFAULTS = {
  destinations: "",
  departure_city: "",
  start_date: "",
  flexible_dates: false,
  nights: "",
  adults: 1,
  children: 0,
  group_kind: "",
  company: "",
  budget: "",
  hotel: "",
  needs: [],
  interests: [],
  name: "",
  phone: "",
  email: "",
  preferred_contact: "Phone",
  message: "",
};

const fade = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: "auto" },
  exit: { opacity: 0, height: 0 },
  transition: { duration: 0.4, ease: EASE },
};

function Section({ n, title, children }) {
  return (
    <fieldset className="border-t border-espresso/10 pt-8 first:border-t-0 first:pt-0">
      <legend className="flex items-center gap-3 font-serif text-2xl sm:text-3xl">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso font-sans text-sm font-semibold text-cream">
          {n}
        </span>
        {title}
      </legend>
      <div className="mt-6">{children}</div>
    </fieldset>
  );
}

/** Pill checkboxes for a list field. */
function Chips({ options, value, onChange, label }) {
  const toggle = (o) => onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o]);
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            onClick={() => toggle(o)}
            className={`rounded-full px-4 py-2 text-sm transition duration-300 ${on ? "bg-terracotta text-cream shadow-[0_1px_2px_rgba(43,33,27,0.12),0_4px_12px_-4px_rgba(43,33,27,0.25)]" : "bg-white ring-1 ring-espresso/15 hover:ring-espresso/35"}`}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

/** Radio pills for a single choice. */
function Pills({ options, register, name }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label key={o} className="cursor-pointer">
          <input type="radio" value={o} className="peer sr-only" {...register(name)} />
          <span className="inline-block rounded-full bg-white px-4 py-2 text-sm ring-1 ring-espresso/15 transition peer-checked:bg-espresso peer-checked:text-cream peer-checked:ring-espresso peer-focus-visible:ring-2 peer-focus-visible:ring-terracotta">
            {o}
          </span>
        </label>
      ))}
    </div>
  );
}

/** The custom / group / business trip enquiry. `?type=` preselects the trip type. */
export default function TripRequestForm() {
  const params = useSearchParams();
  const initial = TRIP_TYPES.some((t) => t.id === params.get("type")) ? params.get("type") : "custom";
  const [done, setDone] = useState(null);
  const [serverError, setServerError] = useState(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { ...DEFAULTS, trip_type: initial, adults: START_ADULTS[initial] } });
  const type = useWatch({ control, name: "trip_type" });

  const pickType = (id) => {
    setValue("trip_type", id, { shouldValidate: false });
    setValue("group_kind", "");
    setValue("adults", START_ADULTS[id]);
  };

  const onSubmit = async ({ website, ...values }) => {
    setServerError(null);
    try {
      await api("/leads/trip-request", {
        method: "POST",
        body: {
          ...values,
          website,
          email: values.email || null,
          start_date: values.start_date || null,
          nights: values.nights === "" ? null : values.nights,
          message: values.message || null,
        },
      });
      setDone(values);
      reset({ ...DEFAULTS, trip_type: values.trip_type });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setServerError(errorMessage(e));
    }
  };

  if (done) {
    const label = TRIP_TYPES.find((t) => t.id === done.trip_type).label.toLowerCase();
    return (
      <div className="py-16 text-center">
        <CheckCircle2 className="mx-auto text-olive" size={52} strokeWidth={1.4} />
        <p className="mt-5 font-serif text-4xl sm:text-5xl">Thank you, {done.name.split(" ")[0]}</p>
        <p className="mx-auto mt-3 max-w-md text-ink-muted">
          We have your {label} request for {done.destinations}. One of our team will{" "}
          {done.preferred_contact === "Email" ? "email" : "call"} you within one working day with ideas and a first
          plan.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button
            href={whatsappLink(`Hello Super Enterprises, I just sent a ${label} request for ${done.destinations}.`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={18} /> Follow up on WhatsApp
          </Button>
          <Button type="button" variant="outline" onClick={() => setDone(null)}>
            Plan another trip
          </Button>
        </div>
      </div>
    );
  }

  const travellerError = errors.adults?.message;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-10">
      <Section n={1} title="What kind of trip?">
        <div role="radiogroup" aria-label="Trip type" className="grid gap-3 sm:grid-cols-3">
          {TRIP_TYPES.map(({ id, label, icon: I, blurb }) => {
            const on = type === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => pickType(id)}
                className={`relative rounded-3xl p-5 text-left transition-colors duration-300 ${on ? "text-cream" : "bg-white ring-1 ring-espresso/12 hover:ring-espresso/30"}`}
              >
                {on && (
                  <motion.span
                    layoutId="trip-type"
                    transition={{ duration: 0.45, ease: EASE }}
                    className="absolute inset-0 rounded-3xl bg-espresso shadow-[0_24px_40px_-24px_rgba(43,33,27,0.8)]"
                  />
                )}
                <span className="relative">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-300 ${on ? "bg-terracotta text-cream" : "bg-sand/70 text-terracotta"}`}
                  >
                    <I size={20} strokeWidth={1.7} />
                  </span>
                  <span className="mt-4 block font-serif text-2xl">{label}</span>
                  <span className={`mt-1 block text-sm leading-relaxed ${on ? "text-sand/90" : "text-ink-muted"}`}>
                    {blurb}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <AnimatePresence initial={false} mode="wait">
          {type !== "custom" && (
            <motion.div key={type} {...fade} className="overflow-hidden">
              <div className="grid gap-5 pt-6 sm:grid-cols-2">
                {type === "business" && (
                  <Field label="Company name" error={errors.company?.message}>
                    <input className={inputClass} autoComplete="organization" {...register("company")} />
                  </Field>
                )}
                <Field label={type === "business" ? "Purpose of the trip" : "What kind of group?"}>
                  <select className={inputClass} {...register("group_kind")}>
                    <option value="">Choose one</option>
                    {(type === "business" ? BUSINESS_KINDS : GROUP_KINDS).map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </Field>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Section>

      <Section n={2} title="Where and when">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Where would you like to go?" error={errors.destinations?.message} className="sm:col-span-2">
            <input
              className={inputClass}
              placeholder="e.g. Bali and Singapore, or somewhere with snow in May"
              {...register("destinations")}
            />
          </Field>
          <Field label="Travelling from">
            <input
              className={inputClass}
              placeholder="e.g. Udupi, Mangaluru or Bengaluru"
              {...register("departure_city")}
            />
          </Field>
          <Field label="How many nights?" error={errors.nights?.message}>
            <input
              type="number"
              min={1}
              max={90}
              inputMode="numeric"
              className={inputClass}
              placeholder="e.g. 6"
              {...register("nights")}
            />
          </Field>
          <Field label="Start date" error={errors.start_date?.message}>
            <input type="date" min={istDate(1)} max={istDate(730)} className={inputClass} {...register("start_date")} />
          </Field>
          <label className="flex cursor-pointer items-center gap-3 self-end pb-3 text-sm">
            <input type="checkbox" className="h-5 w-5 accent-terracotta" {...register("flexible_dates")} />
            My dates are flexible
          </label>
        </div>
      </Section>

      <Section n={3} title="Who is travelling">
        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            name="adults"
            control={control}
            render={({ field }) => <Stepper label="Adults" hint="12+ years" min={1} max={500} editable={type !== "custom"} {...field} />}
          />
          <Controller
            name="children"
            control={control}
            render={({ field }) => <Stepper label="Children" hint="Under 12" min={0} max={200} editable={type !== "custom"} {...field} />}
          />
        </div>
        {travellerError && <p className="mt-2 text-xs text-terracotta">{travellerError}</p>}
      </Section>

      <Section n={4} title="Your preferences">
        <div className="space-y-7">
          <div>
            <p className="mb-3 text-sm font-medium">Budget per person</p>
            <Pills options={BUDGETS} register={register} name="budget" />
          </div>
          <div>
            <p className="mb-3 text-sm font-medium">Hotels</p>
            <Pills options={HOTELS} register={register} name="hotel" />
          </div>
          <div>
            <p className="mb-3 text-sm font-medium">What should we arrange?</p>
            <Controller
              name="needs"
              control={control}
              render={({ field }) => (
                <Chips
                  label="What should we arrange?"
                  options={type === "business" ? NEEDS : NEEDS.filter((n) => n !== "Meeting venue")}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
          <AnimatePresence initial={false}>
            {type !== "business" && (
              <motion.div {...fade} className="overflow-hidden">
                <p className="mb-3 text-sm font-medium">What do you enjoy?</p>
                <Controller
                  name="interests"
                  control={control}
                  render={({ field }) => (
                    <Chips
                      label="What do you enjoy?"
                      options={INTERESTS}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Section>

      <Section n={5} title="Your details">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" error={errors.name?.message}>
            <input className={inputClass} autoComplete="name" {...register("name")} />
          </Field>
          <Field label="Phone" error={errors.phone?.message}>
            <input className={inputClass} type="tel" autoComplete="tel" {...register("phone")} />
          </Field>
          <Field label="Email (optional)" error={errors.email?.message}>
            <input className={inputClass} type="email" autoComplete="email" {...register("email")} />
          </Field>
          <div>
            <p className="text-sm font-medium">How should we contact you?</p>
            <div className="mt-2">
              <Pills options={CONTACT_METHODS} register={register} name="preferred_contact" />
            </div>
          </div>
          <Field label="Anything else we should know? (optional)" className="sm:col-span-2">
            <textarea
              rows={4}
              className={inputClass}
              placeholder="Special occasions, places you must see, food or mobility needs…"
              {...register("message")}
            />
          </Field>
        </div>
      </Section>

      <Honeypot register={register} />
      <div className="flex flex-col gap-4 border-t border-espresso/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-sm text-ink-muted">
          No account needed and no payment. We reply with ideas and a first plan within one working day.
        </p>
        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? "Sending…" : "Send my trip request"}
        </Button>
      </div>
      {serverError && <p className="text-sm text-terracotta">{serverError}</p>}
    </form>
  );
}
