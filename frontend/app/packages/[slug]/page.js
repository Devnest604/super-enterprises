import { CircleCheck, CircleX, Clock, Info, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import CallbackBand from "@/components/home/CallbackBand";
import Reveal, { Stagger, StaggerItem } from "@/components/motion/Reveal";
import BookingPanel from "@/components/package/BookingPanel";
import Gallery from "@/components/package/Gallery";
import PackageCard, { durationLabel } from "@/components/package/PackageCard";
import Reviews from "@/components/package/Reviews";
import JsonLd from "@/components/seo/JsonLd";
import Accordion from "@/components/ui/Accordion";
import { getPackage, getPackageReviews, getPackageSlugs, searchPackages } from "@/lib/data";
import { tripJsonLd } from "@/lib/seo";

const CATEGORY = {
  "umrah-hajj": { label: "Umrah & Hajj", href: "/packages/umrah-hajj" },
  india: { label: "India", href: "/packages/india" },
};

// cacheComponents requires at least one param; unknown slugs still render on demand.
export async function generateStaticParams() {
  const slugs = await getPackageSlugs();
  return (slugs.length ? slugs : ["umrah-classic-15-days"]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const pkg = await getPackage(slug);
  if (!pkg) return { title: "Package not found" };
  return {
    title: pkg.title,
    description: pkg.summary,
    alternates: { canonical: `/packages/${pkg.slug}` },
    openGraph: { title: pkg.title, description: pkg.summary, images: pkg.images?.slice(0, 1), url: `/packages/${pkg.slug}` },
  };
}

export default function PackagePage({ params }) {
  return (
    <Suspense fallback={<div className="container-luxe min-h-screen pt-28"><div className="h-[30rem] animate-pulse rounded-[2rem] bg-sand/60" /></div>}>
      <PackageDetail params={params} />
    </Suspense>
  );
}

async function PackageDetail({ params }) {
  const { slug } = await params;
  const pkg = await getPackage(slug);
  if (!pkg) notFound();

  const cat = CATEGORY[pkg.category];
  const [search, reviews] = await Promise.all([searchPackages({ category: pkg.category, page_size: 4 }), getPackageReviews(slug)]);
  const related = search.items.filter((p) => p.slug !== pkg.slug).slice(0, 3);

  return (
    <>
      <JsonLd data={tripJsonLd(pkg, reviews)} />
      <div className="container-luxe pb-16 pt-28 sm:pt-32">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs uppercase tracking-[0.2em] text-ink-muted">
          <Link href="/packages" className="hover:text-terracotta">Packages</Link>
          {cat && (
            <>
              <span className="mx-2 text-brass">/</span>
              <Link href={cat.href} className="hover:text-terracotta">{cat.label}</Link>
            </>
          )}
        </nav>

        <Gallery images={pkg.images} title={pkg.title} />

        <div className="mt-12 grid gap-14 lg:grid-cols-[1fr_24rem]">
          <div className="min-w-0">
            <Reveal>
              <p className="eyebrow">{cat?.label ?? pkg.destination}</p>
              <h1 className="mt-3 text-5xl sm:text-6xl">{pkg.title}</h1>
              <div className="mt-6 flex flex-wrap gap-2.5 text-sm">
                <Chip icon={Clock}>{durationLabel(pkg)}</Chip>
                <Chip icon={MapPin}>{pkg.cities?.length ? pkg.cities.join(" · ") : pkg.destination}</Chip>
                {pkg.max_group_size && <Chip icon={Users}>Up to {pkg.max_group_size} travellers</Chip>}
              </div>
              {pkg.summary && <p className="mt-8 text-xl leading-relaxed text-ink-muted">{pkg.summary}</p>}
            </Reveal>

            {pkg.highlights?.length > 0 && (
              <Block title="Highlights">
                <Stagger className="grid gap-4 sm:grid-cols-2">
                  {pkg.highlights.map((h) => (
                    <StaggerItem key={h} className="flex gap-3 rounded-2xl bg-sand/50 p-5">
                      <CircleCheck size={20} className="mt-0.5 shrink-0 text-terracotta" /> {h}
                    </StaggerItem>
                  ))}
                </Stagger>
              </Block>
            )}

            {pkg.itinerary?.length > 0 && (
              <Block title="Itinerary">
                <Accordion
                  numbered
                  items={pkg.itinerary.map((d) => ({ key: d.day, meta: `D${d.day}`, title: d.title, body: d.description }))}
                />
              </Block>
            )}

            {(pkg.inclusions?.length > 0 || pkg.exclusions?.length > 0) && (
              <Block title="What's included">
                <div className="grid gap-8 sm:grid-cols-2">
                  <List items={pkg.inclusions} icon={CircleCheck} iconClass="text-olive" heading="Included" />
                  <List items={pkg.exclusions} icon={CircleX} iconClass="text-terracotta" heading="Not included" />
                </div>
              </Block>
            )}

            {pkg.know_before_you_go?.length > 0 && (
              <Block title="Know before you go">
                <div className="rounded-3xl border border-brass/30 bg-brass/5 p-7">
                  <List items={pkg.know_before_you_go} icon={Info} iconClass="text-brass" />
                </div>
              </Block>
            )}

            {pkg.faqs?.length > 0 && (
              <Block title="Questions">
                <Accordion defaultOpen={-1} items={pkg.faqs.map((f) => ({ key: f.question, title: f.question, body: f.answer }))} />
              </Block>
            )}

            <Reviews reviews={reviews} />
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <BookingPanel pkg={pkg} />
          </aside>
        </div>
      </div>

      {related.length > 0 && (
        <section className="bg-sand/40 py-20">
          <div className="container-luxe">
            <h2 className="text-4xl sm:text-5xl">You may also like</h2>
            <Stagger className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <StaggerItem key={p.slug}>
                  <PackageCard pkg={p} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}
      <CallbackBand title="Want this journey your way?" image={pkg.images?.[1] ?? pkg.images?.[0]} />
    </>
  );
}

function Chip({ icon: I, children }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-espresso/15 px-4 py-2">
      <I size={15} className="text-terracotta" /> {children}
    </span>
  );
}

function Block({ title, children }) {
  return (
    <section className="mt-16">
      <Reveal>
        <h2 className="mb-7 text-4xl">{title}</h2>
      </Reveal>
      {children}
    </section>
  );
}

function List({ items = [], icon: I, iconClass, heading }) {
  if (!items.length) return null;
  return (
    <div>
      {heading && <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">{heading}</p>}
      <ul className="space-y-3">
        {items.map((t) => (
          <li key={t} className="flex gap-3">
            <I size={18} className={`mt-1 shrink-0 ${iconClass}`} /> {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
