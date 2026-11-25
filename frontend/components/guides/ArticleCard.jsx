import { ArrowUpRight, ExternalLink, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { IMG } from "@/lib/images";

export const KIND_LABEL = { guide: "Guide", news: "News" };

export const articleDate = (iso) =>
  new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

/** Where a card goes: the article page, or the news source for a link-out update. */
export function articleHref(a) {
  return a.has_page
    ? { href: `/guides/${a.slug}` }
    : { href: a.source_url, target: "_blank", rel: "noopener noreferrer" };
}

function Meta({ a, light = false }) {
  return (
    <p
      className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold ${light ? "text-sand/90" : "text-ink-muted"}`}
    >
      <span
        className={`rounded-full px-2.5 py-1 ${a.kind === "news" ? "bg-terracotta text-cream" : light ? "bg-cream/15 text-cream" : "bg-olive/12 text-olive"}`}
      >
        {KIND_LABEL[a.kind]}
      </span>
      {a.place && (
        <span className="inline-flex items-center gap-1">
          <MapPin size={12} /> {a.place}
        </span>
      )}
      <time dateTime={a.published_on}>{articleDate(a.published_on)}</time>
    </p>
  );
}

/** A guide or news card. `feature` is the large photo card that leads the home box. */
export default function ArticleCard({ article: a, feature = false }) {
  const link = articleHref(a);
  const external = !a.has_page;

  if (feature) {
    return (
      <Link
        {...link}
        className="group relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-[2rem] p-7 text-cream sm:p-9"
      >
        <Image
          src={a.image || IMG.travelFlatlay}
          alt=""
          fill
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="-z-20 object-cover transition-transform duration-[1.2s] ease-luxe group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso via-espresso/55 to-transparent"
        />
        <Meta a={a} light />
        <h3 className="mt-4 max-w-xl text-3xl leading-tight sm:text-4xl">{a.title}</h3>
        <p className="mt-3 max-w-xl text-sand/90">{a.summary}</p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold">
          {external ? `Read on ${a.source_name}` : "Read the guide"}
          {external ? (
            <ExternalLink size={15} />
          ) : (
            <ArrowUpRight
              size={16}
              className="transition-transform duration-500 ease-luxe group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          )}
        </span>
      </Link>
    );
  }

  return (
    <Link
      {...link}
      className="group flex gap-4 rounded-3xl p-3 transition duration-500 ease-luxe hover:bg-white hover:shadow-[0_20px_40px_-30px_rgba(43,33,27,0.5)]"
    >
      <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-sand sm:h-28 sm:w-28">
        <Image
          src={a.image || IMG.travelFlatlay}
          alt=""
          fill
          sizes="112px"
          className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-110"
        />
      </span>
      <span className="min-w-0 flex-1 py-1">
        <Meta a={a} />
        <span className="mt-2 block font-serif text-xl leading-snug group-hover:text-terracotta">{a.title}</span>
        <span className="mt-1 line-clamp-2 block text-sm text-ink-muted">{a.summary}</span>
        {external && (
          <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-terracotta">
            {a.source_name} <ExternalLink size={12} />
          </span>
        )}
      </span>
    </Link>
  );
}
