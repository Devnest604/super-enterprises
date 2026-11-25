import ArticleCard from "@/components/guides/ArticleCard";
import GuidesList from "@/components/guides/GuidesList";
import PageHeader from "@/components/ui/PageHeader";
import { getArticles } from "@/lib/data";
import { IMG } from "@/lib/images";

export const metadata = {
  title: "Travel Guides & News",
  description:
    "Travel advice from the Super Enterprises desk in Udupi, and news from the places our travellers are heading.",
  alternates: { canonical: "/guides" },
};

export default async function GuidesPage() {
  const articles = await getArticles({ limit: 60 });
  const [lead, ...rest] = articles;
  return (
    <>
      <PageHeader
        eyebrow="Travel guides & news"
        title="Read before you go"
        intro="Packing lists, local know-how and the latest travel updates, from our desk to your suitcase."
        image={IMG.travelFlatlay}
        crumbs={[{ label: "Guides & news" }]}
      />
      <section className="container-luxe py-16 sm:py-20">
        {lead ? (
          <>
            <ArticleCard article={lead} feature />
            {rest.length > 0 && (
              <div className="mt-14">
                <GuidesList articles={rest} />
              </div>
            )}
          </>
        ) : (
          <p className="rounded-3xl bg-white p-10 text-center text-ink-muted ring-1 ring-espresso/8">
            Our first guides are on their way. Check back soon.
          </p>
        )}
      </section>
    </>
  );
}
