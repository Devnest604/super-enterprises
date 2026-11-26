"use client";

/* eslint-disable @next/next/no-img-element -- admin preview of a pasted link */
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { refreshArticles } from "@/app/admin/actions";
import { IMAGE_HOSTS, Panel, slugify } from "@/components/admin/ui";
import { Field, inputClass } from "@/components/forms/fields";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";
import { istDate } from "@/lib/trip";

const EMPTY = {
  kind: "guide",
  title: "",
  slug: "",
  summary: "",
  body: "",
  image: "",
  place: "",
  source_name: "",
  source_url: "",
  status: "draft",
  published_on: "",
};

// Paragraphs are edited as text separated by blank lines.
const toForm = (a) => ({
  ...EMPTY,
  ...a,
  body: (a.body ?? []).join("\n\n"),
  image: a.image ?? "",
  published_on: a.published_on ?? "",
});
const toApi = (f) => ({
  ...f,
  body: f.body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean),
  image: f.image.trim() || null,
  published_on: f.published_on || null,
});

/** Create or edit a travel guide or news update. */
export default function ArticleEditor({ article }) {
  const isNew = !article;
  const router = useRouter();
  const [message, setMessage] = useState(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    getFieldState,
    formState: { isSubmitting, isDirty },
  } = useForm({ defaultValues: toForm(article ?? { published_on: istDate() }) });
  const v = useWatch({ control });

  const submit = async (form) => {
    setMessage(null);
    try {
      const saved = await api(isNew ? "/admin/articles" : `/admin/articles/${article.id}`, {
        method: isNew ? "POST" : "PUT",
        body: toApi(form),
      });
      await refreshArticles();
      if (isNew) return router.replace(`/admin/articles/edit?id=${saved.id}&created=1`);
      reset(toForm(saved));
      setMessage({
        ok: true,
        text: saved.status === "published" ? "Saved. It is live on the website." : "Saved as a draft.",
      });
    } catch (e) {
      setMessage({ ok: false, text: e.message || "Could not save." });
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete "${article.title}"? This cannot be undone.`)) return;
    try {
      await api(`/admin/articles/${article.id}`, { method: "DELETE" });
      await refreshArticles();
      router.replace("/admin/articles");
    } catch (e) {
      setMessage({ ok: false, text: e.message || "Could not delete." });
    }
  };

  const news = v.kind === "news";
  const hasText = (v.body ?? "").trim().length > 0;
  const validImage = (() => {
    try {
      const u = new URL(v.image);
      return u.protocol === "https:" && IMAGE_HOSTS.includes(u.hostname);
    } catch {
      return false;
    }
  })();

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-6">
      <Panel title={isNew ? "New guide or news update" : "Edit"}>
        <div role="radiogroup" aria-label="Type" className="flex gap-2">
          {[
            ["guide", "Travel guide"],
            ["news", "News update"],
          ].map(([k, label]) => (
            <label key={k} className="cursor-pointer">
              <input type="radio" value={k} className="peer sr-only" {...register("kind")} />
              <span className="inline-block rounded-full px-5 py-2 text-sm font-semibold ring-1 ring-espresso/15 transition peer-checked:bg-espresso peer-checked:text-cream peer-checked:ring-espresso">
                {label}
              </span>
            </label>
          ))}
        </div>
        <p className="mt-3 max-w-3xl text-sm text-ink-muted">
          {news
            ? "A news update can be a full story written here, or just a short summary with a link to the source (an embassy, airline or government page). Without text, the card opens the source."
            : "A guide is advice from your desk: packing, best seasons, what to expect. It opens as its own page."}
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label="Title" className="md:col-span-2">
            <input
              className={inputClass}
              maxLength={140}
              {...register("title", {
                onChange: (e) => {
                  if (isNew && !getFieldState("slug").isDirty) setValue("slug", slugify(e.target.value));
                },
              })}
            />
          </Field>
          <Field label="Web address (slug)">
            <input className={inputClass} {...register("slug")} />
            <span className="mt-1 block text-xs font-normal text-ink-muted">/guides/{v.slug || "…"}</span>
          </Field>
          <Field label="Country or city">
            <input
              className={inputClass}
              placeholder="e.g. Dubai, Kerala, Thailand"
              maxLength={60}
              {...register("place")}
            />
          </Field>
          <Field
            label={`Summary (${(v.summary ?? "").length}/400): shown on cards and under the title`}
            className="md:col-span-2"
          >
            <textarea rows={2} maxLength={400} className={inputClass} {...register("summary")} />
          </Field>
          <Field label="Photo link" className="md:col-span-2">
            <input className={inputClass} placeholder="https://images.unsplash.com/…" {...register("image")} />
            <span className="mt-1 block text-xs font-normal text-ink-muted">
              Links must start with https:// and come from {IMAGE_HOSTS.join(" or ")}. Leave empty for a default photo.
            </span>
            {validImage && <img src={v.image} alt="" className="mt-3 h-40 w-64 rounded-2xl object-cover" />}
          </Field>
          <Field
            label={`Text${news ? " (optional for a news update with a source link)" : ""}: leave a blank line between paragraphs`}
            className="md:col-span-2"
          >
            <textarea rows={12} className={inputClass} {...register("body")} />
          </Field>
          <Field label="Source name">
            <input
              className={inputClass}
              placeholder="e.g. Embassy of Thailand"
              maxLength={80}
              {...register("source_name")}
            />
          </Field>
          <Field label="Source link (https://)">
            <input className={inputClass} placeholder="https://…" {...register("source_url")} />
          </Field>
          <Field label="Date shown">
            <input type="date" className={inputClass} {...register("published_on")} />
          </Field>
          <Field label="Status">
            <select className={inputClass} {...register("status")}>
              <option value="draft">Draft (hidden)</option>
              <option value="published">Published</option>
            </select>
          </Field>
        </div>
        {news && !hasText && v.source_url && (
          <p className="mt-4 rounded-2xl bg-sand/50 px-4 py-3 text-sm">
            This card will open the source link in a new tab.
          </p>
        )}
      </Panel>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={isSubmitting || (!isNew && !isDirty)}>
          {isSubmitting ? "Saving…" : isNew ? "Create" : "Save changes"}
        </Button>
        {!isNew && v.status === "published" && hasText && (
          <Button href={`/guides/${article.slug}`} variant="outline" target="_blank">
            View on the website
          </Button>
        )}
        {!isNew && (
          <button
            type="button"
            onClick={remove}
            className="ml-auto inline-flex items-center gap-2 text-sm font-semibold text-terracotta hover:underline"
          >
            <Trash2 size={15} /> Delete
          </button>
        )}
        {message && (
          <p role="status" className={`w-full text-sm ${message.ok ? "text-olive" : "text-terracotta"}`}>
            {message.text}
          </p>
        )}
      </div>
    </form>
  );
}
