import { Award, HeartHandshake, Plane, ShieldCheck } from "lucide-react";
import Image from "next/image";

import CallbackBand from "@/components/home/CallbackBand";
import Reveal, { Stagger, StaggerItem } from "@/components/motion/Reveal";
import PageHeader from "@/components/ui/PageHeader";
import SectionHeading from "@/components/ui/SectionHeading";
import { IMG } from "@/lib/images";

export const metadata = {
  title: "About Us",
  description: "Super Enterprises has been Udupi's trusted travel partner since 1991, founded by Mr. U.M. Arif.",
};

// Only facts the agency has published; add dated milestones when the owners supply them.
const TIMELINE = [
  { when: "19 Oct 1991", title: "A small office in Udupi", text: "Mr. U.M. Arif founds Super Enterprises as a tours and travels operator serving the town and the coast." },
  { when: "The early years", title: "Tickets and paperwork", text: "Air and rail reservations, passports and visas become the backbone of the business — for families and companies alike." },
  { when: "Growing with the community", title: "Umrah & Hajj", text: "Close relationships with hotels and transport in Saudi Arabia let us take groups of pilgrims on the journey of a lifetime." },
  { when: "Today", title: "Your full-service travel partner", text: "IATA-accredited ticketing, nine travel services and curated holidays — still arranged personally, still in Udupi." },
];

const VALUES = [
  { icon: HeartHandshake, title: "Personal", text: "You talk to people who know you, not a call centre." },
  { icon: ShieldCheck, title: "Honest", text: "Clear prices, written confirmations, no surprises." },
  { icon: Plane, title: "Accredited", text: "IATA-accredited for airline ticketing." },
  { icon: Award, title: "Experienced", text: "More than three decades of journeys planned." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="Udupi's travel family, since 1991"
        intro="For more than three decades we have helped the people of Udupi and the coast travel — for work, for family, and for faith."
        image={IMG.tajArch}
        crumbs={[{ label: "About" }]}
      />

      <section className="container-luxe grid items-center gap-16 py-20 sm:py-28 lg:grid-cols-2">
        <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="arch relative aspect-[4/5]">
            <Image src={IMG.keralaBackwaters} alt="A houseboat on the Kerala backwaters" fill sizes="(min-width: 1024px) 45vw, 90vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-6 -right-2 rounded-3xl bg-terracotta px-7 py-6 text-cream shadow-xl sm:-right-8">
            <p className="font-serif text-5xl leading-none">1991</p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-cream/80">Founded in Udupi</p>
          </div>
        </Reveal>
        <div>
          <SectionHeading
            eyebrow="Our story"
            title={
              <>
                A household name, <em className="text-terracotta">built one journey at a time</em>
              </>
            }
          />
          <Reveal className="mt-8 space-y-5 text-lg leading-relaxed text-ink-muted">
            <p>
              Super Enterprises began on 19 October 1991, when Mr. U.M. Arif opened a tours and travels office in
              Udupi. The idea was simple: give local families and businesses one trustworthy place to arrange travel.
            </p>
            <p>
              Over the years, that promise grew into a complete travel service — IATA-accredited air ticketing, visas,
              passports, emigration and attestation, bus tickets and car rentals, and carefully arranged Umrah and Hajj
              journeys.
            </p>
            <p>Today we are proud to serve corporate and private clients across the region, many of whom have travelled with us for decades.</p>
          </Reveal>
        </div>
      </section>

      <section className="grain bg-espresso py-24 text-cream sm:py-32">
        <div className="container-luxe">
          <SectionHeading align="center" tone="light" eyebrow="Our journey" title="Three decades, one promise" />
          <Stagger className="relative mx-auto mt-16 max-w-3xl space-y-12 before:absolute before:bottom-2 before:left-[0.45rem] before:top-2 before:w-px before:bg-brass/40 sm:before:left-1/2">
            {TIMELINE.map((t, i) => (
              <StaggerItem key={t.title} className={`relative pl-10 sm:w-1/2 sm:pl-0 ${i % 2 ? "sm:ml-auto sm:pl-12" : "sm:pr-12 sm:text-right"}`}>
                <span className={`absolute left-0 top-2 h-4 w-4 rounded-full border-2 border-brass bg-espresso ${i % 2 ? "sm:-left-2" : "sm:left-auto sm:-right-2"}`} />
                <p className="eyebrow">{t.when}</p>
                <h3 className="mt-2 text-3xl">{t.title}</h3>
                <p className="mt-2 text-sand/75">{t.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="container-luxe py-24">
        <SectionHeading align="center" eyebrow="What we stand for" title="How we work" />
        <Stagger className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map(({ icon: I, title, text }) => (
            <StaggerItem key={title} className="rounded-[1.75rem] bg-white/60 p-8 text-center ring-1 ring-espresso/8">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-olive/10 text-olive">
                <I size={24} strokeWidth={1.5} />
              </span>
              <h3 className="mt-5 text-2xl">{title}</h3>
              <p className="mt-2 text-ink-muted">{text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
      <CallbackBand title="Let's plan your next journey together" />
    </>
  );
}
