import { ExternalLink, MapPin, MessageCircle } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import ArticleCard, { articleDate, KIND_LABEL } from "@/components/guides/ArticleCard";
import Reveal from "@/components/motion/Reveal";
import JsonLd from "@/components/seo/JsonLd";
import TripBand from "@/components/trip/TripBand";
import Button from "@/components/ui/Button";
import PageHeader from "@/components/ui/PageHeader";
import { getArticle, getArticles } from "@/lib/data";
import { IMG } from "@/lib/images";
import { SITE_URL } from "@/lib/seo";
import { SITE, whatsappLink } from "@/lib/site";

export async function generateStaticParams() {
  const slugs = (await getArticles({ limit: 60 })).filter((a) => a.has_page).map((a) => a.slug);
  // Must return at least one param (cacheComponents); the seeded guide is the fallback.
  return (slugs.length ? slugs : ["dubai-long-weekend"]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return { title: "Article not found" };
  return {
    title: a.title,
    description: a.summary,
    alternates: { canonical: `/guides/${a.slug}` },
    openGraph: {
      title: a.title,
      description: a.summary,
      type: "article",
      images: a.image ? [a.image] : undefined,
      url: `/guides/${a.slug}`,
    },
  };
}

export default function ArticlePage({ params }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-espresso" />}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }) {
  const { slug } = await params;
  const [a, all] = await Promise.all([getArticle(slug), getArticles({ limit: 8 })]);
  if (!a) notFound();
  const more = all.filter((x) => x.slug !== a.slug).slice(0, 4);
  const url = `${SITE_URL}/guides/${a.slug}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": a.kind === "news" ? "NewsArticle" : "Article",
          headline: a.title,
          description: a.summary,
          image: a.image ? [a.image] : undefined,
          datePublished: a.published_on,
          dateModified: a.updated_at,
          mainEntityOfPage: url,
          publisher: { "@type": "TravelAgency", name: SITE.name, url: SITE_URL },
        }}
      />
      <PageHeader
        eyebrow={KIND_LABEL[a.kind]}
        title={a.title}
        intro={a.summary}
        image={a.image || IMG.travelFlatlay}
        crumbs={[{ label: "Guides & news", href: "/guides" }, { label: a.title }]}
      >
        <p className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-sand/90">
          {a.place && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={15} className="text-brass" /> {a.place}
            </span>
          )}
          <time dateTime={a.published_on}>{articleDate(a.published_on)}</time>
          <span>By the {SITE.name} desk</span>
        </p>
      </PageHeader>

      <section className="container-luxe grid gap-14 py-16 sm:py-20 lg:grid-cols-[minmax(0,42rem)_1fr] lg:gap-20">
        <Reveal as="article">
          <div className="space-y-6 text-[1.1rem] leading-[1.85]">
            {a.body.map((p, i) => (
              <p
                key={i}
                className={
                  i === 0 ? "font-serif text-2xl leading-relaxed text-espresso sm:text-[1.7rem]" : "text-espresso/90"
                }
              >
                {p}
              </p>
            ))}
          </div>
          {a.source_url && (
            <p className="mt-10 rounded-2xl bg-sand/45 px-5 py-4 text-sm">
              Source:{" "}
              <a
                href={a.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-terracotta hover:underline"
              >
                {a.source_name} <ExternalLink size={13} />
              </a>
            </p>
          )}
          <div className="mt-10 flex flex-wrap gap-3 border-t border-espresso/10 pt-8">
            <Button
              href={whatsappLink(`${a.title}: ${url}`)}
              variant="outline"
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={16} /> Share on WhatsApp
            </Button>
            <Button href="/guides" variant="ghost">
              More guides and news
            </Button>
          </div>
        </Reveal>

        {more.length > 0 && (
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-3xl">Keep reading</h2>
            <ul className="mt-5 space-y-2">
              {more.map((m) => (
                <li key={m.slug}>
                  <ArticleCard article={m} />
                </li>
              ))}
            </ul>
          </aside>
        )}
      </section>

      <TripBand title={a.place ? `Thinking of ${a.place}?` : "Ready to plan your trip?"} className="pb-24" />
    </>
  );
}
