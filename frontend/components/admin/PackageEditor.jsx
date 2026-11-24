"use client";

import { ArrowDown, ArrowLeft, ArrowUp, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";

import { refreshPackagePages } from "@/app/admin/actions";
import { Field, inputClass } from "@/components/forms/fields";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

import { Panel } from "./ui";

// Backend PackageIn (backend/app/schemas/admin.py) is the source of truth for validation.
const LINE_LISTS = ["images", "highlights", "inclusions", "exclusions", "know_before_you_go"];
const COMMA_LISTS = ["cities", "travel_styles"];
const IMAGE_HOSTS = ["images.unsplash.com", "res.cloudinary.com"]; // = next.config.mjs remotePatterns

export const slugify = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);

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
  return v;
}

const num = (x) => (x === "" || x === null || x === undefined || Number.isNaN(Number(x)) ? null : Number(x));

function toApi(v) {
  const body = {};
  for (const k of Object.keys(EMPTY)) body[k] = v[k];
  for (const k of LINE_LISTS) body[k] = v[k].split("\n").map((s) => s.trim()).filter(Boolean);
  for (const k of COMMA_LISTS) body[k] = v[k].split(",").map((s) => s.trim()).filter(Boolean);
  body.duration_days = num(v.duration_days);
  body.duration_nights = num(v.duration_nights);
  body.price = num(v.price);
  body.original_price = num(v.original_price);
  body.max_group_size = num(v.max_group_size);
  body.itinerary = v.itinerary.map((d, i) => ({ ...d, day: i + 1 }));
  body.faqs = v.faqs.filter((f) => f.question.trim() || f.answer.trim());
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
  const imageList = (images ?? "").split("\n").map((s) => s.trim()).filter(Boolean);

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/admin/packages" className="flex items-center gap-2 text-sm font-semibold text-ink-muted hover:text-terracotta">
          <ArrowLeft size={16} /> All packages
        </Link>
        {!isNew && pkg.status === "active" && (
          <Link href={`/packages/${pkg.slug}`} target="_blank" className="text-sm font-semibold text-terracotta hover:underline">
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
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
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
            <input type="number" min={0} className={`${inputClass} lining-nums`} placeholder="optional" {...register("original_price")} />
          </Field>
          <Field label="Max travellers">
            <input type="number" min={1} className={inputClass} placeholder="no limit" {...register("max_group_size")} />
          </Field>
        </div>
        <Field label="Summary (shown on cards and at the top of the page)" className="mt-5">
          <textarea rows={3} maxLength={1000} className={inputClass} {...register("summary")} />
        </Field>
      </Panel>

      <Panel title="Photos">
        <Field label="Image links, one per line. The first is the cover.">
          <textarea rows={4} className={`${inputClass} font-mono text-sm`} placeholder="https://images.unsplash.com/photo-…" {...register("images")} />
          <span className="mt-1 block text-xs font-normal text-ink-muted">Links must start with https:// and come from {IMAGE_HOSTS.join(" or ")}.</span>
        </Field>
        {imageList.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-3">
            {imageList.map((src, i) => (
              <div key={`${src}-${i}`} className="relative h-20 w-28 overflow-hidden rounded-xl bg-sand">
                {/* eslint-disable-next-line @next/next/no-img-element -- preview of any pasted link */}
                <img src={src} alt="" className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-espresso/80 px-2 py-0.5 text-[10px] font-semibold text-cream">Cover</span>}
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
          <Button type="button" size="sm" variant="outline" onClick={() => days.append({ day: days.fields.length + 1, title: "", description: "" })}>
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
                <RowTools index={i} count={days.fields.length} onMove={days.move} onRemove={days.remove} label={`day ${i + 1}`} />
              </div>
              <input className={inputClass} placeholder="Title, e.g. Arrive in Kochi" aria-label={`Day ${i + 1} title`} {...register(`itinerary.${i}.title`, { required: "Give each day a title" })} />
              {errors.itinerary?.[i]?.title && <span className="mt-1 block text-xs text-terracotta">{errors.itinerary[i].title.message}</span>}
              <textarea rows={2} className={inputClass} placeholder="What happens on this day" aria-label={`Day ${i + 1} description`} {...register(`itinerary.${i}.description`)} />
            </li>
          ))}
        </ol>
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
                <RowTools index={i} count={faqs.fields.length} onMove={faqs.move} onRemove={faqs.remove} label={`question ${i + 1}`} />
              </div>
              <input className={inputClass} placeholder="Question" aria-label={`Question ${i + 1}`} {...register(`faqs.${i}.question`)} />
              <textarea rows={2} className={inputClass} placeholder="Answer" aria-label={`Answer ${i + 1}`} {...register(`faqs.${i}.answer`)} />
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
            <input type="checkbox" className="h-4 w-4 accent-terracotta" {...register("featured")} /> Featured on the home page
          </label>
        </div>
        <div className="flex items-center gap-4">
          {message && (
            <p className={`max-w-sm rounded-xl px-3 py-1.5 text-sm ${message.ok ? "text-sand" : "bg-terracotta text-cream"}`} role="status">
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

function RowTools({ index, count, onMove, onRemove, label }) {
  const btn = "rounded-full p-1.5 text-ink-muted transition hover:bg-cream hover:text-espresso disabled:opacity-30";
  return (
    <div className="flex gap-1">
      <button type="button" className={btn} disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${label} up`}>
        <ArrowUp size={15} />
      </button>
      <button type="button" className={btn} disabled={index === count - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${label} down`}>
        <ArrowDown size={15} />
      </button>
      <button type="button" className={`${btn} hover:text-terracotta`} onClick={() => onRemove(index)} aria-label={`Remove ${label}`}>
        <Trash2 size={15} />
      </button>
    </div>
  );
}
