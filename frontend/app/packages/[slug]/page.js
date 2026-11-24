import { CircleCheck, CircleX, Clock, Info, MapPin, Star, Users } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import CallbackBand from "@/components/home/CallbackBand";
import Reveal, { Stagger, StaggerItem } from "@/components/motion/Reveal";
import BookingPanel from "@/components/package/BookingPanel";
import Gallery from "@/components/package/Gallery";
import Itinerary from "@/components/package/Itinerary";
import { routeLabel, SERVICES, TRAVEL_FACTS, TRAVEL_LISTS } from "@/components/package/meta";
import PackageCard from "@/components/package/PackageCard";
import Reviews from "@/components/package/Reviews";
import SectionNav from "@/components/package/SectionNav";
import JsonLd from "@/components/seo/JsonLd";
import Accordion from "@/components/ui/Accordion";
import { getPackage, getPackageReviews, getPackageSlugs, searchPackages } from "@/lib/data";
import { tripJsonLd } from "@/lib/seo";

const CATEGORY = {
  "umrah-hajj": { label: "Umrah & Hajj", href: "/packages/umrah-hajj" },
  india: { label: "India", href: "/packages/india" },
  international: { label: "International", href: "/packages/international" },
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
    <Suspense
      fallback={
        <div className="container-luxe min-h-screen pt-28">
          <div className="h-[30rem] animate-pulse rounded-[2rem] bg-sand/60" />
        </div>
      }
    >
      <PackageDetail params={params} />
    </Suspense>
  );
}

function groupLabel(pkg) {
  const { min_travellers: min, max_group_size: max } = pkg;
  if (min && max) return `${min}–${max} travellers`;
  if (min) return `Minimum ${min} travellers`;
  if (max) return `Up to ${max} travellers`;
  return null;
}

async function PackageDetail({ params }) {
  const { slug } = await params;
  const pkg = await getPackage(slug);
  if (!pkg) notFound();

  const cat = CATEGORY[pkg.category];
  const [search, reviews] = await Promise.all([
    searchPackages({ category: pkg.category, page_size: 4 }),
    getPackageReviews(slug),
  ]);
  const related = search.items.filter((p) => p.slug !== pkg.slug).slice(0, 3);

  const info = pkg.travel_info ?? {};
  const facts = TRAVEL_FACTS.filter(({ key }) => info[key]);
  const infoLists = TRAVEL_LISTS.filter(({ key }) => info[key]?.length);
  const hasTravel = facts.length > 0 || infoLists.length > 0 || pkg.know_before_you_go?.length > 0;
  const hasPolicies = pkg.cancellation_policy?.length > 0 || pkg.payment_policy?.length > 0 || pkg.terms?.length > 0;
  const services = SERVICES.filter((s) => pkg.services?.includes(s.key));
  const group = groupLabel(pkg);

  const sections = [
    { id: "overview", label: "Overview" },
    pkg.itinerary?.length > 0 && { id: "itinerary", label: "Itinerary" },
    pkg.hotels?.length > 0 && { id: "hotels", label: "Hotels" },
    (pkg.inclusions?.length > 0 || pkg.exclusions?.length > 0) && { id: "inclusions", label: "Inclusions" },
    hasTravel && { id: "before-you-travel", label: "Before you travel" },
    hasPolicies && { id: "policies", label: "Policies" },
    pkg.faqs?.length > 0 && { id: "faqs", label: "Questions" },
    reviews.length > 0 && { id: "reviews", label: "Reviews" },
  ].filter(Boolean);

  return (
    <>
      <JsonLd data={tripJsonLd(pkg, reviews)} />
      <div className="container-luxe pb-16 pt-28 sm:pt-32">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs uppercase tracking-[0.2em] text-ink-muted">
          <Link href="/packages" className="hover:text-terracotta">
            Packages
          </Link>
          {cat && (
            <>
              <span className="mx-2 text-brass">/</span>
              <Link href={cat.href} className="hover:text-terracotta">
                {cat.label}
              </Link>
            </>
          )}
        </nav>

        <Gallery images={pkg.images} title={pkg.title} />

        <div className="mt-12 grid gap-14 lg:grid-cols-[1fr_24rem]">
          <div className="min-w-0">
            <Reveal>
              <div className="flex flex-wrap items-center gap-2">
                <p className="eyebrow">{cat?.label ?? pkg.destination}</p>
                {pkg.travel_styles?.map((t) => (
                  <span key={t} className="rounded-full bg-sand/70 px-3 py-1 text-xs font-semibold text-espresso">
                    {t}
                  </span>
                ))}
              </div>
              <h1 className="mt-3 text-5xl sm:text-6xl">{pkg.title}</h1>
              <div className="mt-6 flex flex-wrap gap-2.5 text-sm">
                <Chip icon={Clock}>
                  {pkg.duration_nights} night{pkg.duration_nights === 1 ? "" : "s"} · {pkg.duration_days} day
                  {pkg.duration_days === 1 ? "" : "s"}
                </Chip>
                <Chip icon={MapPin}>
                  {pkg.stays?.length ? routeLabel(pkg.stays) : pkg.cities?.length ? pkg.cities.join(" · ") : pkg.destination}
                </Chip>
                {group && <Chip icon={Users}>{group}</Chip>}
                {pkg.rating_count > 0 && (
                  <Chip icon={Star}>
                    {pkg.rating_avg.toFixed(1)} · {pkg.rating_count} reviews
                  </Chip>
                )}
              </div>
            </Reveal>

            <SectionNav sections={sections} />

            <section id="overview" className="scroll-mt-40 pt-10">
              {pkg.summary && <p className="text-xl leading-relaxed text-ink-muted">{pkg.summary}</p>}

              {services.length > 0 && (
                <div className="mt-8 rounded-3xl bg-white/70 p-6 ring-1 ring-espresso/8">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">The price includes</p>
                  <ul className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
                    {services.map(({ key, label, icon: I }) => (
                      <li key={key} className="flex flex-col items-center gap-2 text-center text-sm">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-olive/10 text-olive">
                          <I size={20} strokeWidth={1.6} />
                        </span>
                        {label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {pkg.highlights?.length > 0 && (
                <>
                  <h2 className="mb-6 mt-12 text-3xl">Highlights</h2>
                  <Stagger className="grid gap-4 sm:grid-cols-2">
                    {pkg.highlights.map((h, i) => (
                      <StaggerItem key={i} className="flex gap-3 rounded-2xl bg-sand/50 p-5">
                        <CircleCheck size={20} className="mt-0.5 shrink-0 text-terracotta" /> {h}
                      </StaggerItem>
                    ))}
                  </Stagger>
                </>
              )}
            </section>

            {pkg.itinerary?.length > 0 && (
              <Block id="itinerary" title="Day-by-day itinerary" intro={pkg.stays?.length ? routeLabel(pkg.stays) : null}>
                <Itinerary days={pkg.itinerary} />
              </Block>
            )}

            {pkg.hotels?.length > 0 && (
              <Block id="hotels" title="Where you'll stay" intro="Hotels are confirmed at booking; if one is full, we book a similar hotel in the same category.">
                <Stagger className="grid gap-4 sm:grid-cols-2">
                  {pkg.hotels.map((h, i) => (
                    <StaggerItem key={`${h.city}-${i}`} className="rounded-3xl bg-white/70 p-6 ring-1 ring-espresso/8">
                      <div className="flex items-start justify-between gap-3">
                        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">
                          <MapPin size={13} className="text-terracotta" /> {h.city}
                        </p>
                        {h.nights ? (
                          <span className="rounded-full bg-sand/70 px-3 py-1 text-xs font-semibold">
                            {h.nights} night{h.nights === 1 ? "" : "s"}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-3 font-serif text-2xl leading-snug">{h.name}</p>
                      {h.stars ? (
                        <p className="mt-2 flex gap-0.5" aria-label={`${h.stars}-star`}>
                          {Array.from({ length: h.stars }, (_, n) => (
                            <Star key={n} size={14} className="fill-brass text-brass" />
                          ))}
                        </p>
                      ) : null}
                      {h.room && <p className="mt-2 text-sm text-ink-muted">{h.room}</p>}
                    </StaggerItem>
                  ))}
                </Stagger>
              </Block>
            )}

            {(pkg.inclusions?.length > 0 || pkg.exclusions?.length > 0) && (
              <Block id="inclusions" title="What's included">
                <div className="grid gap-6 sm:grid-cols-2">
                  {pkg.inclusions?.length > 0 && (
                    <div className="rounded-3xl bg-olive/5 p-6 ring-1 ring-olive/15">
                      <List items={pkg.inclusions} icon={CircleCheck} iconClass="text-olive" heading="Included" />
                    </div>
                  )}
                  {pkg.exclusions?.length > 0 && (
                    <div className="rounded-3xl bg-terracotta/5 p-6 ring-1 ring-terracotta/15">
                      <List items={pkg.exclusions} icon={CircleX} iconClass="text-terracotta" heading="Not included" />
                    </div>
                  )}
                </div>
              </Block>
            )}

            {hasTravel && (
              <Block
                id="before-you-travel"
                title={`Before you travel to ${pkg.destination}`}
                intro="The essentials to know before you leave home. Ask us anything that isn't covered here."
              >
                {facts.length > 0 && (
                  <dl className="grid gap-px overflow-hidden rounded-3xl bg-espresso/10 ring-1 ring-espresso/10 sm:grid-cols-2">
                    {facts.map(({ key, label }) => (
                      <div key={key} className="bg-cream p-6">
                        <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-brass-deep">{label}</dt>
                        <dd className="mt-2 leading-relaxed">{info[key]}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {infoLists.length > 0 && (
                  <div className="mt-8 grid gap-6 sm:grid-cols-2">
                    {infoLists.map(({ key, label }) => (
                      <div key={key} className="rounded-3xl bg-white/70 p-6 ring-1 ring-espresso/8">
                        <List items={info[key]} icon={CircleCheck} iconClass="text-olive" heading={label} />
                      </div>
                    ))}
                  </div>
                )}
                {pkg.know_before_you_go?.length > 0 && (
                  <div className="mt-8 rounded-3xl border border-brass/30 bg-brass/5 p-7">
                    <List items={pkg.know_before_you_go} icon={Info} iconClass="text-brass-deep" heading="Good to know for this trip" />
                  </div>
                )}
              </Block>
            )}

            {hasPolicies && (
              <Block id="policies" title="Payment and cancellation">
                <div className="grid gap-6 md:grid-cols-2">
                  <PolicyTable title="Payment schedule" rows={pkg.payment_policy} />
                  <PolicyTable title="Cancellation charges" rows={pkg.cancellation_policy} />
                </div>
                {pkg.terms?.length > 0 && (
                  <div className="mt-6">
                    <Accordion
                      defaultOpen={-1}
                      items={[
                        {
                          key: "terms",
                          title: "Terms and conditions",
                          body: (
                            <ul className="list-disc space-y-2 pl-5 text-ink-muted">
                              {pkg.terms.map((t, i) => (
                                <li key={i}>{t}</li>
                              ))}
                            </ul>
                          ),
                        },
                      ]}
                    />
                  </div>
                )}
              </Block>
            )}

            {pkg.faqs?.length > 0 && (
              <Block id="faqs" title="Questions">
                <Accordion defaultOpen={-1} items={pkg.faqs.map((f, i) => ({ key: i, title: f.question, body: f.answer }))} />
              </Block>
            )}

            {reviews.length > 0 && (
              <div id="reviews" className="scroll-mt-40">
                <Reviews reviews={reviews} />
              </div>
            )}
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
    <span className="inline-flex items-center gap-2 rounded-full border border-espresso/15 bg-white/50 px-4 py-2">
      <I size={15} className="text-terracotta" /> {children}
    </span>
  );
}

function Block({ id, title, intro, children }) {
  return (
    <section id={id} className="scroll-mt-40 pt-16">
      <Reveal>
        <h2 className="text-4xl">{title}</h2>
        {intro && <p className="mt-2 text-ink-muted">{intro}</p>}
      </Reveal>
      <div className="mt-7">{children}</div>
    </section>
  );
}

function List({ items = [], icon: I, iconClass, heading }) {
  if (!items.length) return null;
  return (
    <div>
      {heading && <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">{heading}</p>}
      <ul className="space-y-3">
        {items.map((t, i) => (
          <li key={i} className="flex gap-3">
            <I size={18} className={`mt-1 shrink-0 ${iconClass}`} /> {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function PolicyTable({ title, rows = [] }) {
  if (!rows.length) return null;
  return (
    <div className="overflow-hidden rounded-3xl bg-white/70 ring-1 ring-espresso/8">
      <p className="border-b border-espresso/10 px-6 py-4 font-serif text-2xl">{title}</p>
      <table className="w-full text-left text-[0.95rem]">
        <tbody className="divide-y divide-espresso/8">
          {rows.map((r, i) => (
            <tr key={i}>
              <th scope="row" className="px-6 py-3.5 font-normal text-ink-muted">
                {r.when}
              </th>
              <td className="px-6 py-3.5 text-right font-semibold">{r.charge}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
