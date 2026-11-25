import { Compass } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import CallbackButton from "@/components/callback/CallbackButton";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import TripBand from "@/components/trip/TripBand";
import PageHeader from "@/components/ui/PageHeader";
import { getDestinations, searchPackages } from "@/lib/data";

import PackageCard from "./PackageCard";
import PackageFilters, { SortSelect } from "./PackageFilters";
import { FILTER_KEYS, toApiParams } from "./filters";

/**
 * Shared by /packages, /packages/umrah-hajj and /packages/india.
 * The header is static; everything that reads searchParams streams in behind Suspense.
 */
export default function PackagesListing({ searchParams, category, header }) {
  return (
    <>
      <PageHeader {...header} />
      <section className="container-luxe py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[18rem_1fr]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Suspense fallback={<div className="h-80 animate-pulse rounded-3xl bg-sand/60" />}>
              <Filters category={category} />
            </Suspense>
          </aside>
          <div>
            <Suspense fallback={<GridSkeleton />}>
              <Results searchParams={searchParams} category={category} />
            </Suspense>
          </div>
        </div>
      </section>
      <TripBand className="pb-20 sm:pb-28" />
    </>
  );
}

async function Filters({ category }) {
  const destinations = await getDestinations();
  return <PackageFilters destinations={destinations} fixedCategory={category} />;
}

async function Results({ searchParams, category }) {
  const search = await searchParams;
  const api = toApiParams(search, category);
  const { items, total, page, page_size } = await searchPackages(api);
  const pages = Math.max(1, Math.ceil(total / page_size));

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-ink-muted">
          <span className="font-serif text-2xl text-espresso">{total}</span> {total === 1 ? "journey" : "journeys"} found
        </p>
        <SortSelect />
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl bg-white/60 p-12 text-center ring-1 ring-espresso/8">
          <Compass size={40} strokeWidth={1.2} className="mx-auto text-brass" />
          <h2 className="mt-4 text-3xl">No journeys match those filters</h2>
          <p className="mx-auto mt-3 max-w-md text-ink-muted">
            Try widening your search — or tell us what you have in mind and we will plan it for you.
          </p>
          <CallbackButton className="mt-8">Plan a custom trip</CallbackButton>
        </div>
      ) : (
        <Stagger key={JSON.stringify(api)} className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((p, i) => (
            <StaggerItem key={p.slug}>
              <PackageCard pkg={p} priority={i < 3} />
            </StaggerItem>
          ))}
        </Stagger>
      )}

      {pages > 1 && <Pagination search={search} page={page} pages={pages} />}
    </>
  );
}

function Pagination({ search, page, pages }) {
  const href = (p) => {
    const qs = new URLSearchParams();
    for (const k of FILTER_KEYS) {
      const v = search?.[k];
      if (v && k !== "page") qs.set(k, Array.isArray(v) ? v[0] : v);
    }
    if (p > 1) qs.set("page", String(p));
    return qs.size ? `?${qs}` : "?";
  };
  return (
    <nav aria-label="Pagination" className="mt-12 flex justify-center gap-2">
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === page ? "page" : undefined}
          className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold transition ${p === page ? "bg-espresso text-cream" : "border border-espresso/15 hover:border-terracotta hover:text-terracotta"}`}
        >
          {p}
        </Link>
      ))}
    </nav>
  );
}

function GridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-[1.75rem] bg-white/60 ring-1 ring-espresso/8">
          <div className="aspect-[4/3] animate-pulse bg-sand/70" />
          <div className="space-y-3 p-6">
            <div className="h-3 w-1/3 animate-pulse rounded bg-sand" />
            <div className="h-6 w-3/4 animate-pulse rounded bg-sand" />
            <div className="h-8 w-1/3 animate-pulse rounded bg-sand" />
          </div>
        </div>
      ))}
    </div>
  );
}
