import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import CallbackBand from "@/components/home/CallbackBand";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import Icon from "@/components/ui/Icon";
import PageHeader from "@/components/ui/PageHeader";
import { getServices } from "@/lib/data";
import { IMG } from "@/lib/images";
import { SERVICES_NAV } from "@/lib/site";

export const metadata = {
  title: "Travel Services",
  description: "Air tickets, visas, passports, emigration, attestation, bus tickets, Umrah & Hajj and car rental in Udupi.",
};

export default async function ServicesPage() {
  const services = await getServices();
  const list = services.length ? services : SERVICES_NAV;

  return (
    <>
      <PageHeader
        eyebrow="Travel services"
        title="Everything your journey needs, at one desk"
        intro="From the first passport application to the last airport transfer, our Udupi team handles the details in person."
        image={IMG.peaks}
        crumbs={[{ label: "Services" }]}
      />
      <section className="container-luxe py-20 sm:py-28">
        <Stagger className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {list.map((s, i) => (
            <StaggerItem key={s.slug}>
              <Link
                href={`/services/${s.slug}`}
                className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-white/60 p-9 ring-1 ring-espresso/8 transition-all duration-700 ease-luxe hover:-translate-y-1.5 hover:bg-white hover:shadow-[0_30px_60px_-30px_rgba(43,33,27,0.45)]"
              >
                <span className="absolute right-8 top-8 font-serif text-6xl text-sand transition-colors duration-500 group-hover:text-terracotta/20">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-terracotta/10 text-terracotta transition-colors duration-500 group-hover:bg-terracotta group-hover:text-cream">
                  <Icon name={s.icon} size={24} strokeWidth={1.5} />
                </span>
                <h2 className="mt-8 text-3xl">{s.title}</h2>
                {s.summary && <p className="mt-3 flex-1 text-ink-muted">{s.summary}</p>}
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta">
                  Learn more &amp; enquire
                  <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
      <CallbackBand title="Not sure which service you need?" />
    </>
  );
}
