import ArticleCard from "@/components/guides/ArticleCard";
import Reveal from "@/components/motion/Reveal";
import Button from "@/components/ui/Button";
import SectionHeading from "@/components/ui/SectionHeading";
import { getArticles } from "@/lib/data";

/**
 * Home: the latest guide as a large card beside a list of recent news and
 * guides, all written by the agency in the admin dashboard. Hidden when there
 * are none.
 */
export default async function GuidesNews() {
  const articles = await getArticles({ limit: 7 });
  if (!articles.length) return null;
  // Lead with the newest guide that has its own page (it has a photo and a story).
  const lead = articles.find((a) => a.has_page && a.kind === "guide") ?? articles[0];
  const rest = articles.filter((a) => a !== lead).slice(0, 4);

  return (
    <section className="container-luxe py-20 sm:py-28">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          eyebrow="Travel guides & news"
          title="Before you go"
          intro="Advice from our desk and updates from the places our travellers are heading."
        />
        <Reveal>
          <Button href="/guides" variant="outline">
            All guides and news
          </Button>
        </Reveal>
      </div>

      <Reveal className="mt-12">
        <div className="grid gap-6 rounded-[2.5rem] bg-sand/45 p-4 ring-1 ring-espresso/8 sm:p-6 lg:grid-cols-[1.15fr_1fr]">
          <ArticleCard article={lead} feature />
          {rest.length > 0 && (
            <ul className="flex flex-col justify-center divide-y divide-espresso/8">
              {rest.map((a) => (
                <li key={a.slug} className="py-1.5">
                  <ArticleCard article={a} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </Reveal>
    </section>
  );
}
