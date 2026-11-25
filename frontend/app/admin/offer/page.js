"use client";

import { ChevronRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { refreshOfferStrip } from "@/app/admin/actions";
import { Badge, ListState, Panel, useAdminData } from "@/components/admin/ui";
import { Field, inputClass } from "@/components/forms/fields";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

const TONES = [
  ["terracotta", "Terracotta", "bg-terracotta"],
  ["olive", "Olive", "bg-olive"],
  ["espresso", "Espresso", "bg-espresso"],
];
const LINKS = [
  ["/packages", "All packages"],
  ["/packages/india", "India"],
  ["/packages/international", "International"],
  ["/packages/umrah-hajj", "Umrah & Hajj"],
  ["/plan-my-trip", "Plan my trip"],
];

const toForm = (o) => ({ ...o, starts_on: o.starts_on ?? "", ends_on: o.ends_on ?? "" });

export default function Page() {
  const { data, error, reload } = useAdminData("/admin/offer-banner");
  return (
    <ListState data={data && { items: [data] }} error={error} reload={reload}>
      {data && <OfferForm offer={data} />}
    </ListState>
  );
}

function OfferForm({ offer }) {
  const [state, setState] = useState(offer);
  const [message, setMessage] = useState(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { isSubmitting, isDirty },
  } = useForm({ defaultValues: toForm(offer) });
  const v = useWatch({ control });

  const submit = async (form) => {
    setMessage(null);
    try {
      const saved = await api("/admin/offer-banner", {
        method: "PUT",
        body: { ...form, starts_on: form.starts_on || null, ends_on: form.ends_on || null },
      });
      setState(saved);
      reset(toForm(saved));
      await refreshOfferStrip();
      setMessage({ ok: true, text: saved.showing ? "Saved. The strip is showing on every page." : "Saved." });
    } catch (e) {
      setMessage({ ok: false, text: e.message || "Could not save the offer." });
    }
  };

  const tone = TONES.find(([t]) => t === v.tone)?.[2] ?? "bg-terracotta";

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-6">
      <Panel
        title="Offer strip"
        action={
          <Badge className={state.showing ? "bg-olive/15 text-olive" : "bg-espresso/10 text-ink-muted"}>
            {state.showing ? "Showing now" : "Not showing"}
          </Badge>
        }
      >
        <p className="max-w-3xl text-sm text-ink-muted">
          A slim strip above the menu on every page. It shows while it is switched on and today is between the start and
          end dates (leave a date empty for no limit). Visitors can close it; after you edit it, it shows to them again.
        </p>

        {/* Live preview */}
        <div className="mt-6 overflow-hidden rounded-2xl ring-1 ring-espresso/10">
          <p className="bg-sand/50 px-4 py-2 text-xs text-ink-muted">Preview</p>
          <div className={`flex h-10 items-center justify-center gap-2 px-4 text-sm text-cream ${tone}`}>
            <Sparkles size={14} />
            <span className="truncate">{v.message || "Your offer message"}</span>
            {v.link_url && (
              <span className="inline-flex shrink-0 items-center font-semibold underline underline-offset-4">
                {v.link_label || "View offers"} <ChevronRight size={14} />
              </span>
            )}
          </div>
        </div>

        <label className="mt-6 flex w-fit cursor-pointer items-center gap-3 text-sm font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-terracotta" {...register("active")} />
          Show the strip on the website
        </label>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label={`Message (${(v.message ?? "").length}/140)`} className="md:col-span-2">
            <input
              maxLength={140}
              placeholder="Summer holidays: up to 15% off Kerala and Goa packages"
              className={inputClass}
              {...register("message")}
            />
          </Field>
          <Field label="Link (a page on this site, or a full https:// address)">
            <input placeholder="/packages/india" className={inputClass} {...register("link_url")} />
            <span className="mt-2 flex flex-wrap gap-1.5">
              {LINKS.map(([href, label]) => (
                <button
                  key={href}
                  type="button"
                  onClick={() => setValue("link_url", href, { shouldDirty: true })}
                  className="rounded-full bg-sand/60 px-3 py-1 text-xs font-semibold text-ink-muted hover:text-espresso"
                >
                  {label}
                </button>
              ))}
            </span>
          </Field>
          <Field label="Link text">
            <input maxLength={30} placeholder="View offers" className={inputClass} {...register("link_label")} />
          </Field>
          <Field label="Starts on">
            <input type="date" className={inputClass} {...register("starts_on")} />
          </Field>
          <Field label="Ends on (last day shown)">
            <input type="date" className={inputClass} {...register("ends_on")} />
          </Field>
        </div>

        <fieldset className="mt-6">
          <legend className="text-sm font-medium">Colour</legend>
          <div className="mt-2 flex gap-3">
            {TONES.map(([t, label, bg]) => (
              <label
                key={t}
                className="flex cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-sm ring-1 ring-espresso/10 has-[:checked]:ring-2 has-[:checked]:ring-espresso"
              >
                <input type="radio" value={t} className="sr-only" {...register("tone")} />
                <span className={`h-5 w-5 rounded-full ${bg}`} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </Panel>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? "Saving…" : "Save offer"}
        </Button>
        {message && (
          <p role="status" className={`text-sm ${message.ok ? "text-olive" : "text-terracotta"}`}>
            {message.text}
          </p>
        )}
      </div>
    </form>
  );
}
