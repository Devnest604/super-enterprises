import { ArrowRight, FileText } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import ServiceEnquiryForm from "@/components/forms/ServiceEnquiryForm";
import Reveal, { Stagger, StaggerItem } from "@/components/motion/Reveal";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import PageHeader from "@/components/ui/PageHeader";
import { getService } from "@/lib/data";
import { IMG } from "@/lib/images";
import { SERVICES_NAV, SITE, whatsappLink } from "@/lib/site";

const HEADER_IMG = {
  "air-tickets": IMG.planeWing,
  reconfirmation: IMG.airportTraveller,
  passports: IMG.passports,
  emigration: IMG.runway,
  "visa-assistance": IMG.globe,
  "certificate-attestation": IMG.signing,
  "bus-tickets": IMG.bus,
  "umrah-hajj": IMG.makkah,
  "tourist-car-rental": IMG.taxi,
};

export function generateStaticParams() {
  return SERVICES_NAV.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = await getService(slug);
  return s ? { title: s.title, description: s.summary } : { title: "Service not found" };
}

export default function ServicePage({ params }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-espresso" />}>
      <ServiceDetail params={params} />
    </Suspense>
  );
}

async function ServiceDetail({ params }) {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) notFound();
  const others = SERVICES_NAV.filter((s) => s.slug !== slug);

  return (
    <>
      <PageHeader
        eyebrow="Travel services"
        title={service.title}
        intro={service.summary}
        image={HEADER_IMG[slug] ?? IMG.travelFlatlay}
        crumbs={[{ label: "Services", href: "/services" }, { label: service.title }]}
      />

      <section className="container-luxe grid gap-14 py-16 sm:py-24 lg:grid-cols-[1fr_28rem]">
        <div className="min-w-0">
          <Reveal className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-terracotta text-cream">
              <Icon name={service.icon} size={28} strokeWidth={1.5} />
            </span>
            <p className="eyebrow">How we help</p>
          </Reveal>
          <Reveal className="mt-8 space-y-5 text-lg leading-relaxed text-ink-muted">
            {service.body.map((p) => (
              <p key={p.slice(0, 40)}>{p}</p>
            ))}
          </Reveal>

          {service.process_steps?.length > 0 && (
            <div className="mt-16">
              <h2 className="text-4xl">The process</h2>
              <Stagger className="relative mt-10 space-y-8 before:absolute before:bottom-6 before:left-[1.4rem] before:top-6 before:w-px before:bg-brass/40">
                {service.process_steps.map((step, i) => (
                  <StaggerItem key={step} className="relative flex items-center gap-6">
                    <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream font-serif text-xl text-terracotta ring-1 ring-brass/60">
                      {i + 1}
                    </span>
                    <span className="text-lg">{step}</span>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          )}

          {service.documents_required?.length > 0 && (
            <div className="mt-16 rounded-[2rem] bg-sand/50 p-8 sm:p-10">
              <h2 className="text-3xl">What to bring</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {service.documents_required.map((d) => (
                  <li key={d} className="flex gap-3">
                    <FileText size={18} className="mt-1 shrink-0 text-olive" /> {d}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {slug === "umrah-hajj" && (
            <Reveal className="mt-12">
              <Button href="/packages/umrah-hajj" size="lg">
                See our Umrah &amp; Hajj packages <ArrowRight size={18} />
              </Button>
            </Reveal>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[2rem] bg-white p-7 shadow-[0_30px_60px_-35px_rgba(43,33,27,0.5)] ring-1 ring-espresso/8 sm:p-8">
            <p className="eyebrow">Enquire</p>
            <h2 className="mt-2 text-3xl">Tell us what you need</h2>
            <p className="mb-6 mt-2 text-sm text-ink-muted">
              No account needed. Prefer to talk? Call{" "}
              <a className="font-semibold text-terracotta" href={`tel:${SITE.primaryPhone}`}>
                {SITE.mobiles[0]}
              </a>{" "}
              or{" "}
              <a className="font-semibold text-terracotta" href={whatsappLink(`Hello, I have a question about ${service.title}.`)} target="_blank" rel="noopener noreferrer">
                WhatsApp us
              </a>
              .
            </p>
            <ServiceEnquiryForm service={service} />
          </div>
        </aside>
      </section>

      <section className="border-t border-espresso/10 bg-sand/30 py-16">
        <div className="container-luxe">
          <p className="eyebrow">Other services</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {others.map((s) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-espresso/15 bg-cream px-5 py-2.5 text-sm transition hover:border-terracotta hover:text-terracotta"
              >
                <Icon name={s.icon} size={16} /> {s.title}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
