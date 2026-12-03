import { Award, HeartHandshake, Plane, ShieldCheck } from "lucide-react";

import CallbackBand from "@/components/home/CallbackBand";
import ArchReveal from "@/components/motion/ArchReveal";
import Reveal, { Stagger, StaggerItem } from "@/components/motion/Reveal";
import PageHeader from "@/components/ui/PageHeader";
import SectionHeading from "@/components/ui/SectionHeading";
import OfficePhoto from "@/components/ui/OfficePhoto";
import { IMG } from "@/lib/images";
import { SITE } from "@/lib/site";

export const metadata = {
  title: "About Us",
  description:
    "Super Enterprises has been Udupi's trusted travel partner since 1991. Founded by Mr. U. Mohammed Aslam and now run by his son, Mr. U.M. Arif.",
};

// Only facts the agency has published or confirmed; add dated milestones when the owners supply them.
const TIMELINE = [
  {
    when: "19 October 1991",
    title: "An office opens in Udupi",
    text: `${SITE.founder} founds Super Enterprises as a tours and travels agency for the town and the coast.`,
  },
  {
    when: "The early years",
    title: "Tickets and paperwork",
    text: "Air tickets, passports and visas become the heart of the business, for families and companies alike.",
  },
  {
    when: "The next generation",
    title: "A son takes the helm",
    text: `${SITE.owner} takes over from his father and widens the agency into a complete travel service.`,
  },
  {
    when: "Today",
    title: "Your full-service travel partner",
    text: "IATA-accredited ticketing, nine travel services, holidays in India and abroad, and Umrah and Hajj journeys, all still arranged personally in Udupi.",
  },
];

const FAMILY = [
  {
    badge: "1991",
    role: "Founder",
    name: SITE.founder,
    text: "Opened Super Enterprises in Udupi on 19 October 1991, with one promise: to look after every traveller personally.",
  },
  {
    badge: "Today",
    role: "Runs the agency today",
    name: SITE.owner,
    text: "Took over from his father and leads Super Enterprises today, keeping that promise for a new generation of travellers.",
  },
];

const VALUES = [
  {
    icon: HeartHandshake,
    title: "Personal",
    text: "You talk to people who know you, not a call centre.",
  },
  {
    icon: ShieldCheck,
    title: "Honest",
    text: "Clear prices, written confirmations, no surprises.",
  },
  {
    icon: Plane,
    title: "Accredited",
    text: "IATA-accredited for airline ticketing.",
  },
  {
    icon: Award,
    title: "Experienced",
    text: "More than three decades of journeys, planned with care.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="Udupi's travel family since 1991"
        intro="For more than three decades, one family has helped the people of Udupi and the coast travel for work, for family and for faith."
        image={IMG.tajArch}
        crumbs={[{ label: "About" }]}
      />

      <section className="container-luxe grid items-center gap-16 py-20 sm:py-28 lg:grid-cols-2">
        <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
          <ArchReveal className="arch relative aspect-[4/5]">
            {/* Near the top on tall screens, where it is the largest image. */}
            <OfficePhoto eager />
          </ArchReveal>
          <div className="absolute -bottom-6 -right-2 rounded-3xl bg-terracotta px-7 py-6 text-cream shadow-xl sm:-right-8">
            <p className="font-serif text-5xl leading-none">1991</p>
            <p className="mt-1 text-xs text-cream">Founded in Udupi</p>
          </div>
        </Reveal>
        <div>
          <SectionHeading
            eyebrow="Our story"
            title={
              <>
                A household name, built one journey at a time
              </>
            }
          />
          <Reveal className="mt-8 space-y-5 text-lg leading-relaxed text-ink-muted">
            <p>
              Super Enterprises opened on 19 October 1991, when {SITE.founder} set up a tours and travels office in
              Udupi. His aim was simple: to give local families and businesses one place they could trust with their
              travel.
            </p>
            <p>
              His son, {SITE.owner}, later took over the business. Under his leadership it has grown into a complete
              travel service: IATA-accredited air ticketing, visas, passports, emigration and certificate attestation,
              bus tickets and car rental, holidays across India and abroad, and Umrah and Hajj journeys.
            </p>
            <p>
              Today we serve private travellers and companies across the region, and many of our clients have travelled
              with us for decades.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="container-luxe pb-24">
        <SectionHeading eyebrow="A family business" title="Two generations, one name" />
        <Stagger className="mt-12 grid gap-6 md:grid-cols-2">
          {FAMILY.map((p) => (
            <StaggerItem
              key={p.name}
              className="flex gap-6 rounded-[1.75rem] bg-white/70 p-8 shadow-[0_18px_40px_-28px_rgba(43,33,27,0.45)] ring-1 ring-espresso/8"
            >
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-sand font-serif text-lg text-espresso ring-1 ring-brass/40">
                {p.badge}
              </span>
              <div>
                <p className="eyebrow">{p.role}</p>
                <h3 className="mt-2 text-3xl">{p.name}</h3>
                <p className="mt-3 leading-relaxed text-ink-muted">{p.text}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="grain bg-espresso py-24 text-cream sm:py-32">
        <div className="container-luxe">
          <SectionHeading align="center" tone="light" eyebrow="Our journey" title="Three decades, one promise" />
          <Stagger className="relative mx-auto mt-16 max-w-3xl space-y-12 before:absolute before:bottom-2 before:left-[0.45rem] before:top-2 before:w-px before:bg-brass/40 sm:before:left-1/2">
            {TIMELINE.map((t, i) => (
              <StaggerItem
                key={t.title}
                className={`relative pl-10 sm:w-1/2 sm:pl-0 ${i % 2 ? "sm:ml-auto sm:pl-12" : "sm:pr-12 sm:text-right"}`}
              >
                <span
                  className={`absolute left-0 top-2 h-4 w-4 rounded-full border-2 border-brass bg-espresso ${i % 2 ? "sm:-left-2" : "sm:left-auto sm:-right-2"}`}
                />
                <p className="eyebrow">{t.when}</p>
                <h3 className="mt-2 text-3xl">{t.title}</h3>
                <p className="mt-2 text-sand/90">{t.text}</p>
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
