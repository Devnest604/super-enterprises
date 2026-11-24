import PageHeader from "@/components/ui/PageHeader";
import { IMG } from "@/lib/images";

export default function LegalPage({ title, updated, sections }) {
  return (
    <>
      <PageHeader eyebrow="Legal" title={title} intro={`Last updated ${updated}`} image={IMG.beach} crumbs={[{ label: title }]} />
      <article className="container-luxe max-w-3xl py-16 sm:py-24">
        {sections.map((s) => (
          <section key={s.heading} className="mb-10">
            <h2 className="text-3xl">{s.heading}</h2>
            {s.body.map((p) => (
              <p key={p.slice(0, 32)} className="mt-4 leading-relaxed text-ink-muted">
                {p}
              </p>
            ))}
          </section>
        ))}
      </article>
    </>
  );
}
