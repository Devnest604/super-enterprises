import { Award, Compass, HeartHandshake, Plane } from "lucide-react";
import Image from "next/image";

import { getCurrentYear } from "@/components/layout/CurrentYear";
import CountUp from "@/components/motion/CountUp";
import ArchReveal from "@/components/motion/ArchReveal";
import Reveal, { Stagger, StaggerItem } from "@/components/motion/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { IMG } from "@/lib/images";
import { SERVICES_NAV, SITE } from "@/lib/site";

const REASONS = [
  { icon: Award, title: "Three decades of trust", text: "Families in Udupi have travelled with us since 1991 — many now with their children and grandchildren." },
  { icon: Plane, title: "IATA-accredited ticketing", text: "We issue airline tickets directly, so changes and reissues are quick and fares are transparent." },
  { icon: HeartHandshake, title: "A person, not a portal", text: "Talk to the same people from enquiry to return, in person at our office or on the phone." },
  { icon: Compass, title: "Everything under one roof", text: "Passports, visas, attestation, flights, hotels and cars — no running between agencies." },
];

export default async function WhyUs() {
  const years = (await getCurrentYear()) - SITE.founded;
  return (
    <section className="py-20 sm:py-28">
      <div className="container-luxe grid gap-16 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <SectionHeading
            eyebrow="Why Super Enterprises"
            title={
              <>
                The comfort of being <em className="text-terracotta">looked after</em>
              </>
            }
          />
          <Stagger className="mt-12 grid gap-10 sm:grid-cols-2">
            {REASONS.map(({ icon: I, title, text }) => (
              <StaggerItem key={title}>
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-terracotta/10 text-terracotta">
                  <I size={24} strokeWidth={1.5} />
                </span>
                <h3 className="mt-5 text-2xl">{title}</h3>
                <p className="mt-2 text-ink-muted">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <Reveal className="relative">
          <ArchReveal className="arch relative aspect-[4/5] w-full">
            <Image src={IMG.tajArch} alt="The Taj Mahal framed by a sandstone arch" fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover" />
          </ArchReveal>
          <div className="absolute -bottom-8 left-4 right-4 grid grid-cols-3 divide-x divide-espresso/10 rounded-3xl bg-cream p-6 text-center shadow-[0_30px_60px_-30px_rgba(43,33,27,0.5)] sm:left-8 sm:right-8">
            <Stat value={<CountUp from={1950} to={SITE.founded} />} label="Founded" />
            <Stat value={<CountUp to={years} suffix="+" />} label="Years" />
            <Stat value={<CountUp to={SERVICES_NAV.length} />} label="Services" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Stat({ value, label }) {
  return (
    <div className="px-2">
      <p className="font-serif text-4xl text-terracotta sm:text-5xl">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-ink-muted">{label}</p>
    </div>
  );
}
