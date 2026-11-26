"use client";

import { ArrowDown, ArrowLeft, ArrowUp, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";

import { refreshPackagePages } from "@/app/admin/actions";
import { IMAGE_HOSTS, slugify } from "@/components/admin/ui";
import { Field, inputClass } from "@/components/forms/fields";
import Button from "@/components/ui/Button";
import { MEALS, SERVICES, TRAVEL_FACTS, TRAVEL_LISTS } from "@/components/package/meta";
import { api } from "@/lib/api";

import { Panel } from "./ui";

// Backend PackageIn (backend/app/schemas/admin.py) is the source of truth for validation.
const LINE_LISTS = ["images", "highlights", "inclusions", "exclusions", "know_before_you_go", "terms"];
const COMMA_LISTS = ["cities", "travel_styles"];

const EMPTY = {
  title: "",
  slug: "",
  category: "india",
  destination: "",
  cities: [],
  travel_styles: [],
  duration_days: 3,
  duration_nights: 2,
  price: "",
  original_price: null,
  images: [],
  summary: "",
  highlights: [],
  itinerary: [],
  inclusions: [],
  exclusions: [],
  know_before_you_go: [],
  faqs: [],
  max_group_size: null,
  min_travellers: null,
  stays: [],
  services: [],
  hotels: [],
  price_options: [],
  cancellation_policy: [],
  payment_policy: [],
  terms: [],
  travel_info: {},
  featured: false,
  status: "draft",
};

/** API package → form values (lists become text, one item per line or comma). */
function toForm(pkg) {
  const v = { ...EMPTY, ...pkg };
  for (const k of LINE_LISTS) v[k] = (v[k] ?? []).join("\n");
  for (const k of COMMA_LISTS) v[k] = (v[k] ?? []).join(", ");
  v.original_price = v.original_price ?? "";
  v.max_group_size = v.max_group_size ?? "";
  v.min_travellers = v.min_travellers ?? "";
  v.itinerary = (v.itinerary ?? []).map((d) => ({
    city: "",
    stay: "",
    meals: [],
    ...d,
    activities: (d.activities ?? []).join("\n"),
  }));
  v.hotels = (v.hotels ?? []).map((h) => ({ ...h, stars: h.stars ?? "", nights: h.nights ?? "" }));
  const info = { ...(v.travel_info ?? {}) };
  for (const { key } of TRAVEL_LISTS) info[key] = (info[key] ?? []).join("\n");
  v.travel_info = info;
  return v;
}

const lines = (t) =>
  (t ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

const num = (x) => (x === "" || x === null || x === undefined || Number.isNaN(Number(x)) ? null : Number(x));

function toApi(v) {
  const body = {};
  for (const k of Object.keys(EMPTY)) body[k] = v[k];
  for (const k of LINE_LISTS)
    body[k] = v[k]
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  for (const k of COMMA_LISTS)
    body[k] = v[k]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  body.duration_days = num(v.duration_days);
  body.duration_nights = num(v.duration_nights);
  body.price = num(v.price);
  body.original_price = num(v.original_price);
  body.max_group_size = num(v.max_group_size);
  body.min_travellers = num(v.min_travellers);
  body.itinerary = v.itinerary.map((d, i) => ({
    ...d,
    day: i + 1,
    meals: d.meals || [],
    activities: lines(d.activities),
  }));
  body.faqs = v.faqs.filter((f) => f.question.trim() || f.answer.trim());
  body.stays = v.stays.filter((x) => x.city.trim()).map((x) => ({ city: x.city.trim(), nights: num(x.nights) ?? 0 }));
  body.services = v.services || [];
  body.hotels = v.hotels
    .filter((h) => h.city.trim() && h.name.trim())
    .map((h) => ({ ...h, stars: num(h.stars), nights: num(h.nights) }));
  body.price_options = v.price_options
    .filter((o) => o.label.trim())
    .map((o) => ({ label: o.label.trim(), price: num(o.price) ?? 0 }));
  body.cancellation_policy = v.cancellation_policy.filter((r) => r.when.trim() && r.charge.trim());
  body.payment_policy = v.payment_policy.filter((r) => r.when.trim() && r.charge.trim());
  const info = {};
  for (const { key } of TRAVEL_FACTS) info[key] = (v.travel_info?.[key] ?? "").trim();
  for (const { key } of TRAVEL_LISTS) info[key] = lines(v.travel_info?.[key]);
  body.travel_info = info;
  return body;
}

export default function PackageEditor({ pkg }) {
  const isNew = !pkg;
  const router = useRouter();
  const [message, setMessage] = useState(null);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    getFieldState,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ defaultValues: toForm(pkg ?? EMPTY) });
  const days = useFieldArray({ control, name: "itinerary" });
  const faqs = useFieldArray({ control, name: "faqs" });
  const stays = useFieldArray({ control, name: "stays" });
  const hotels = useFieldArray({ control, name: "hotels" });
  const prices = useFieldArray({ control, name: "price_options" });
  const cancellation = useFieldArray({ control, name: "cancellation_policy" });
  const payment = useFieldArray({ control, name: "payment_policy" });
  const images = useWatch({ control, name: "images" });
  const slug = useWatch({ control, name: "slug" });

  const submit = async (values) => {
    setMessage(null);
    try {
      const saved = await api(isNew ? "/admin/packages" : `/admin/packages/${pkg.id}`, {
        method: isNew ? "POST" : "PUT",
        body: toApi(values),
      });
      await refreshPackagePages();
      if (isNew) {
        router.replace(`/admin/packages/edit?id=${saved.id}&created=1`);
      } else {
        reset(toForm(saved));
        setMessage({ ok: true, text: saved.status === "active" ? "Saved. The live page is updated." : "Saved." });
      }
    } catch (e) {
      setMessage({ ok: false, text: e.message || "Could not save. Please check the form." });
    }
  };

  const req = (label) => ({ required: `${label} is required` });
  const imageList = (images ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/packages"
          className="flex items-center gap-2 text-sm font-semibold text-ink-muted hover:text-terracotta"
        >
          <ArrowLeft size={16} /> All packages
        </Link>
        {!isNew && pkg.status === "active" && (
          <Link
            href={`/packages/${pkg.slug}`}
            target="_blank"
            className="text-sm font-semibold text-terracotta hover:underline"
          >
            Open the live page
          </Link>
        )}
      </div>

      <Panel title={isNew ? "New package" : "Basics"}>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Title" error={errors.title?.message} className="md:col-span-2">
            <input
              className={inputClass}
              {...register("title", {
                ...req("Title"),
                onChange: (e) => {
                  if (isNew && !getFieldState("slug").isDirty) setValue("slug", slugify(e.target.value));
                },
              })}
            />
          </Field>
          <Field label="Web address (slug)" error={errors.slug?.message}>
            <input className={inputClass} {...register("slug", req("Slug"))} />
            <span className="mt-1 block text-xs font-normal text-ink-muted">/packages/{slug || "…"}</span>
          </Field>
          <Field label="Category">
            <select className={inputClass} {...register("category")}>
              <option value="india">India</option>
              <option value="international">International</option>
              <option value="umrah-hajj">Umrah &amp; Hajj</option>
            </select>
          </Field>
          <Field label="Destination (used in filters)" error={errors.destination?.message}>
            <input className={inputClass} placeholder="e.g. Kerala" {...register("destination", req("Destination"))} />
          </Field>
          <Field label="Cities (comma separated)">
            <input className={inputClass} placeholder="Kochi, Munnar, Alleppey" {...register("cities")} />
          </Field>
          <Field label="Travel styles (comma separated)" className="md:col-span-2">
            <input className={inputClass} placeholder="Family, Nature, Honeymoon" {...register("travel_styles")} />
          </Field>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-3 lg:grid-cols-6">
          <Field label="Days" error={errors.duration_days?.message}>
            <input type="number" min={1} className={inputClass} {...register("duration_days", req("Days"))} />
          </Field>
          <Field label="Nights">
            <input type="number" min={0} className={inputClass} {...register("duration_nights")} />
          </Field>
          <Field label="Price per adult (₹)" error={errors.price?.message}>
            <input type="number" min={0} className={`${inputClass} lining-nums`} {...register("price", req("Price"))} />
          </Field>
          <Field label="Struck-through price">
            <input
              type="number"
              min={0}
              className={`${inputClass} lining-nums`}
              placeholder="optional"
              {...register("original_price")}
            />
          </Field>
          <Field label="Max travellers">
            <input
              type="number"
              min={1}
              className={inputClass}
              placeholder="no limit"
              {...register("max_group_size")}
            />
          </Field>
          <Field label="Min travellers">
            <input type="number" min={1} className={inputClass} placeholder="any" {...register("min_travellers")} />
          </Field>
        </div>
        <Field label="Summary (shown on cards and at the top of the page)" className="mt-5">
          <textarea rows={3} maxLength={1000} className={inputClass} {...register("summary")} />
        </Field>
      </Panel>

      <Panel
        title="Route and what's included"
        action={
          <Button type="button" size="sm" variant="outline" onClick={() => stays.append({ city: "", nights: 1 })}>
            <Plus size={14} /> Add city
          </Button>
        }
      >
        <p className="-mt-2 mb-4 text-sm text-ink-muted">
          The route shows at the top of the page, e.g. Bangkok (2N) → Phuket (3N). Add the cities in travel order.
        </p>
        {stays.fields.length === 0 && <p className="text-sm text-ink-muted">No route yet.</p>}
        <ol className="space-y-3">
          {stays.fields.map((f, i) => (
            <li key={f.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-sand/40 p-3">
              <input
                className={`${inputClass} !mt-0 min-w-0 flex-1`}
                placeholder="City"
                aria-label={`Route stop ${i + 1} city`}
                {...register(`stays.${i}.city`)}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="number"
                  min={0}
                  className={`${inputClass} !mt-0 w-20`}
                  aria-label={`Route stop ${i + 1} nights`}
                  {...register(`stays.${i}.nights`)}
                />
                nights
              </label>
              <RowTools
                index={i}
                count={stays.fields.length}
                onMove={stays.move}
                onRemove={stays.remove}
                label={`stop ${i + 1}`}
              />
            </li>
          ))}
        </ol>
        <fieldset className="mt-6">
          <legend className="text-sm font-medium">The price includes</legend>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {SERVICES.map(({ key, label, icon: I }) => (
              <label key={key} className="cursor-pointer">
                <input type="checkbox" value={key} className="peer sr-only" {...register("services")} />
                <span className="inline-flex items-center gap-2 rounded-full border border-espresso/15 px-4 py-2 text-sm transition peer-checked:border-olive peer-checked:bg-olive peer-checked:text-cream peer-focus-visible:ring-2 peer-focus-visible:ring-terracotta">
                  <I size={15} /> {label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </Panel>

      <Panel
        title="Price options"
        action={
          <Button type="button" size="sm" variant="outline" onClick={() => prices.append({ label: "", price: "" })}>
            <Plus size={14} /> Add option
          </Button>
        }
      >
        <p className="-mt-2 mb-4 text-sm text-ink-muted">
          Extra prices shown under the main price, e.g. single room, child with or without bed, land only.
        </p>
        {prices.fields.length === 0 && <p className="text-sm text-ink-muted">No extra options.</p>}
        <ol className="space-y-3">
          {prices.fields.map((f, i) => (
            <li key={f.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-sand/40 p-3">
              <input
                className={`${inputClass} !mt-0 min-w-0 flex-[2]`}
                placeholder="e.g. Child 6–11 with extra bed"
                aria-label={`Price option ${i + 1} label`}
                {...register(`price_options.${i}.label`)}
              />
              <input
                type="number"
                min={0}
                className={`${inputClass} !mt-0 w-36 lining-nums`}
                placeholder="₹"
                aria-label={`Price option ${i + 1} price`}
                {...register(`price_options.${i}.price`)}
              />
              <RowTools
                index={i}
                count={prices.fields.length}
                onMove={prices.move}
                onRemove={prices.remove}
                label={`option ${i + 1}`}
              />
            </li>
          ))}
        </ol>
      </Panel>

      <Panel title="Photos">
        <Field label="Image links, one per line. The first is the cover.">
          <textarea
            rows={4}
            className={`${inputClass} font-mono text-sm`}
            placeholder="https://images.unsplash.com/photo-…"
            {...register("images")}
          />
          <span className="mt-1 block text-xs font-normal text-ink-muted">
            Links must start with https:// and come from {IMAGE_HOSTS.join(" or ")}.
          </span>
        </Field>
        {imageList.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-3">
            {imageList.map((src, i) => (
              <div key={`${src}-${i}`} className="relative h-20 w-28 overflow-hidden rounded-xl bg-sand">
                {/* eslint-disable-next-line @next/next/no-img-element -- preview of any pasted link */}
                <img src={src} alt="" className="h-full w-full object-cover" />
                {i === 0 && (
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-espresso/80 px-2 py-0.5 text-[10px] font-semibold text-cream">
                    Cover
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel title="Details">
        <p className="-mt-2 mb-5 text-sm text-ink-muted">One item per line.</p>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Highlights">
            <textarea rows={5} className={inputClass} {...register("highlights")} />
          </Field>
          <Field label="Know before you go">
            <textarea rows={5} className={inputClass} {...register("know_before_you_go")} />
          </Field>
          <Field label="Inclusions">
            <textarea rows={5} className={inputClass} {...register("inclusions")} />
          </Field>
          <Field label="Exclusions">
            <textarea rows={5} className={inputClass} {...register("exclusions")} />
          </Field>
        </div>
      </Panel>

      <Panel
        title="Itinerary"
        action={
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              days.append({
                day: days.fields.length + 1,
                title: "",
                description: "",
                city: "",
                stay: "",
                activities: "",
                meals: [],
              })
            }
          >
            <Plus size={14} /> Add day
          </Button>
        }
      >
        {days.fields.length === 0 && <p className="text-sm text-ink-muted">No days yet.</p>}
        <ol className="space-y-4">
          {days.fields.map((f, i) => (
            <li key={f.id} className="rounded-2xl bg-sand/40 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">Day {i + 1}</p>
                <RowTools
                  index={i}
                  count={days.fields.length}
                  onMove={days.move}
                  onRemove={days.remove}
                  label={`day ${i + 1}`}
                />
              </div>
              <input
                className={inputClass}
                placeholder="Title, e.g. Arrive in Kochi"
                aria-label={`Day ${i + 1} title`}
                {...register(`itinerary.${i}.title`, { required: "Give each day a title" })}
              />
              {errors.itinerary?.[i]?.title && (
                <span className="mt-1 block text-xs text-terracotta">{errors.itinerary[i].title.message}</span>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className={inputClass}
                  placeholder="City or area, e.g. Bangkok"
                  aria-label={`Day ${i + 1} city`}
                  {...register(`itinerary.${i}.city`)}
                />
                <input
                  className={inputClass}
                  placeholder="Overnight stay, e.g. Hotel in Bangkok"
                  aria-label={`Day ${i + 1} overnight stay`}
                  {...register(`itinerary.${i}.stay`)}
                />
              </div>
              <textarea
                rows={3}
                className={inputClass}
                placeholder="The day's plan, one activity per line"
                aria-label={`Day ${i + 1} activities`}
                {...register(`itinerary.${i}.activities`)}
              />
              <textarea
                rows={2}
                className={inputClass}
                placeholder="More about the day (optional)"
                aria-label={`Day ${i + 1} description`}
                {...register(`itinerary.${i}.description`)}
              />
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                <span className="text-ink-muted">Meals included:</span>
                {MEALS.map((m) => (
                  <label key={m} className="flex items-center gap-2 capitalize">
                    <input
                      type="checkbox"
                      value={m}
                      className="h-4 w-4 accent-terracotta"
                      {...register(`itinerary.${i}.meals`)}
                    />{" "}
                    {m}
                  </label>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel
        title="Hotels"
        action={
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => hotels.append({ city: "", name: "", stars: "", nights: "", room: "" })}
          >
            <Plus size={14} /> Add hotel
          </Button>
        }
      >
        <p className="-mt-2 mb-4 text-sm text-ink-muted">
          Name the hotel, or describe the category, e.g. &ldquo;4★ beach resort or similar&rdquo;.
        </p>
        {hotels.fields.length === 0 && <p className="text-sm text-ink-muted">No hotels yet.</p>}
        <ol className="space-y-3">
          {hotels.fields.map((f, i) => (
            <li key={f.id} className="rounded-2xl bg-sand/40 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">Hotel {i + 1}</p>
                <RowTools
                  index={i}
                  count={hotels.fields.length}
                  onMove={hotels.move}
                  onRemove={hotels.remove}
                  label={`hotel ${i + 1}`}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-[1fr_2fr]">
                <input
                  className={inputClass}
                  placeholder="City"
                  aria-label={`Hotel ${i + 1} city`}
                  {...register(`hotels.${i}.city`)}
                />
                <input
                  className={inputClass}
                  placeholder="Hotel name or category"
                  aria-label={`Hotel ${i + 1} name`}
                  {...register(`hotels.${i}.name`)}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-[8rem_8rem_1fr]">
                <select className={inputClass} aria-label={`Hotel ${i + 1} stars`} {...register(`hotels.${i}.stars`)}>
                  <option value="">Stars</option>
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                    <option key={n} value={n}>
                      {n}★
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  className={inputClass}
                  placeholder="Nights"
                  aria-label={`Hotel ${i + 1} nights`}
                  {...register(`hotels.${i}.nights`)}
                />
                <input
                  className={inputClass}
                  placeholder="Room type (optional)"
                  aria-label={`Hotel ${i + 1} room type`}
                  {...register(`hotels.${i}.room`)}
                />
              </div>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel title="Before you travel">
        <p className="-mt-2 mb-5 text-sm text-ink-muted">
          Useful facts about the destination. Leave anything blank to hide it. Lists take one item per line.
        </p>
        <div className="grid gap-5 md:grid-cols-2">
          {TRAVEL_FACTS.map(({ key, label }) => (
            <Field key={key} label={label}>
              <textarea rows={2} className={inputClass} {...register(`travel_info.${key}`)} />
            </Field>
          ))}
          {TRAVEL_LISTS.map(({ key, label }) => (
            <Field key={key} label={label}>
              <textarea rows={5} className={inputClass} {...register(`travel_info.${key}`)} />
            </Field>
          ))}
        </div>
      </Panel>

      <Panel title="Policies">
        <PolicyRows
          title="Cancellation charges"
          rows={cancellation}
          name="cancellation_policy"
          register={register}
          whenHint="e.g. 15 to 29 days before departure"
          chargeHint="e.g. 30% of the package cost"
        />
        <PolicyRows
          title="Payment schedule"
          rows={payment}
          name="payment_policy"
          register={register}
          whenHint="e.g. To confirm the booking"
          chargeHint="e.g. 25% advance"
        />
        <Field label="Terms and conditions (one per line)" className="mt-6">
          <textarea rows={6} className={inputClass} {...register("terms")} />
        </Field>
      </Panel>

      <Panel
        title="Questions and answers"
        action={
          <Button type="button" size="sm" variant="outline" onClick={() => faqs.append({ question: "", answer: "" })}>
            <Plus size={14} /> Add question
          </Button>
        }
      >
        {faqs.fields.length === 0 && <p className="text-sm text-ink-muted">No questions yet.</p>}
        <ol className="space-y-4">
          {faqs.fields.map((f, i) => (
            <li key={f.id} className="rounded-2xl bg-sand/40 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">Question {i + 1}</p>
                <RowTools
                  index={i}
                  count={faqs.fields.length}
                  onMove={faqs.move}
                  onRemove={faqs.remove}
                  label={`question ${i + 1}`}
                />
              </div>
              <input
                className={inputClass}
                placeholder="Question"
                aria-label={`Question ${i + 1}`}
                {...register(`faqs.${i}.question`)}
              />
              <textarea
                rows={2}
                className={inputClass}
                placeholder="Answer"
                aria-label={`Answer ${i + 1}`}
                {...register(`faqs.${i}.answer`)}
              />
            </li>
          ))}
        </ol>
      </Panel>

      <div className="sticky bottom-4 z-10 flex flex-col gap-4 rounded-[1.5rem] bg-espresso p-4 text-cream shadow-2xl sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-5 text-sm">
          <label className="flex items-center gap-2">
            Status
            <select className="rounded-full bg-cream px-3 py-1.5 text-espresso" {...register("status")}>
              <option value="draft">Draft (hidden)</option>
              <option value="active">Live</option>
              <option value="archived">Archived</option>
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="h-4 w-4 accent-terracotta" {...register("featured")} /> Featured on the
            home page
          </label>
        </div>
        <div className="flex items-center gap-4">
          {message && (
            <p
              className={`max-w-sm rounded-xl px-3 py-1.5 text-sm ${message.ok ? "text-sand" : "bg-terracotta text-cream"}`}
              role="status"
            >
              {message.text}
            </p>
          )}
          <Button type="submit" disabled={isSubmitting || (!isNew && !isDirty)}>
            {isSubmitting ? "Saving…" : isNew ? "Create package" : "Save changes"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function PolicyRows({ title, rows, name, register, whenHint, chargeHint }) {
  return (
    <div className="mt-6 first:mt-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-medium">{title}</p>
        <Button type="button" size="sm" variant="outline" onClick={() => rows.append({ when: "", charge: "" })}>
          <Plus size={14} /> Add row
        </Button>
      </div>
      {rows.fields.length === 0 && <p className="text-sm text-ink-muted">No rows yet.</p>}
      <ol className="space-y-3">
        {rows.fields.map((f, i) => (
          <li key={f.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-sand/40 p-3">
            <input
              className={`${inputClass} !mt-0 min-w-0 flex-1`}
              placeholder={whenHint}
              aria-label={`${title} row ${i + 1}: when`}
              {...register(`${name}.${i}.when`)}
            />
            <input
              className={`${inputClass} !mt-0 min-w-0 flex-1`}
              placeholder={chargeHint}
              aria-label={`${title} row ${i + 1}: amount`}
              {...register(`${name}.${i}.charge`)}
            />
            <RowTools
              index={i}
              count={rows.fields.length}
              onMove={rows.move}
              onRemove={rows.remove}
              label={`row ${i + 1}`}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}

function RowTools({ index, count, onMove, onRemove, label }) {
  const btn = "rounded-full p-1.5 text-ink-muted transition hover:bg-cream hover:text-espresso disabled:opacity-30";
  return (
    <div className="flex gap-1">
      <button
        type="button"
        className={btn}
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
        aria-label={`Move ${label} up`}
      >
        <ArrowUp size={15} />
      </button>
      <button
        type="button"
        className={btn}
        disabled={index === count - 1}
        onClick={() => onMove(index, index + 1)}
        aria-label={`Move ${label} down`}
      >
        <ArrowDown size={15} />
      </button>
      <button
        type="button"
        className={`${btn} hover:text-terracotta`}
        onClick={() => onRemove(index)}
        aria-label={`Remove ${label}`}
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}
