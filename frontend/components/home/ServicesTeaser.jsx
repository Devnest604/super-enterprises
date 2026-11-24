import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import Icon from "@/components/ui/Icon";
import SectionHeading from "@/components/ui/SectionHeading";
import { getServices } from "@/lib/data";
import { SERVICES_NAV } from "@/lib/site";

export default async function ServicesTeaser() {
  const services = await getServices();
  // Fall back to the static nav list if the API is unavailable.
  const list = services.length ? services : SERVICES_NAV;

  return (
    <section className="bg-sand/40 py-24 sm:py-32">
      <div className="container-luxe">
        <SectionHeading
          align="center"
          eyebrow="Travel services"
          title="Every document, every ticket, one desk"
          intro="Beyond holidays, we take care of the paperwork and bookings that make travel possible."
        />
        <Stagger className="mt-14 grid gap-px overflow-hidden rounded-[2rem] bg-espresso/10 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => (
            <StaggerItem key={s.slug} className="bg-cream">
              <Link href={`/services/${s.slug}`} className="group flex h-full flex-col gap-4 p-8 transition-colors duration-500 hover:bg-white">
                <span className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-olive/10 text-olive transition-colors duration-500 group-hover:bg-terracotta group-hover:text-cream">
                    <Icon name={s.icon} size={22} strokeWidth={1.6} />
                  </span>
                  <ArrowUpRight size={18} className="text-ink-muted transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-terracotta" />
                </span>
                <span className="font-serif text-2xl">{s.title}</span>
                {s.summary && <span className="text-[0.95rem] text-ink-muted">{s.summary}</span>}
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
