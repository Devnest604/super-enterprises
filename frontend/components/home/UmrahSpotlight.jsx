import { ArrowRight, Check, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import CallbackButton from "@/components/callback/CallbackButton";
import ArchReveal from "@/components/motion/ArchReveal";
import Reveal, { Stagger, StaggerItem } from "@/components/motion/Reveal";
import Button from "@/components/ui/Button";
import { searchPackages } from "@/lib/data";
import { IMG } from "@/lib/images";
import { formatPrice } from "@/lib/site";

const POINTS = [
  "Hotels close to the Haram in Makkah and Madinah",
  "Visa, flights and transfers handled for you",
  "Group coordinator travelling with you from Udupi",
  "Guided ziyarat in both holy cities",
];

export default async function UmrahSpotlight() {
  const { items } = await searchPackages({ category: "umrah-hajj", sort: "price_asc", page_size: 3 });

  return (
    <section className="grain relative overflow-hidden bg-espresso py-20 text-cream sm:py-28">
      <div className="container-luxe grid items-center gap-16 lg:grid-cols-[1fr_1.05fr]">
        <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
          <ArchReveal className="arch relative aspect-[4/5]">
            <Image src={IMG.madinah} alt="Masjid an-Nabawi, Madinah" fill sizes="(min-width: 1024px) 45vw, 90vw" className="object-cover" />
          </ArchReveal>
          <div className="arch absolute -bottom-10 -right-4 hidden aspect-[3/4] w-40 border-4 border-espresso sm:block lg:-right-10 lg:w-52">
            <Image src={IMG.kaaba} alt="The Kaaba during Umrah" fill sizes="220px" className="object-cover" />
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow">Pilgrimages</p>
            <h2 className="mt-4 text-4xl sm:text-5xl lg:text-6xl">
              Umrah &amp; Hajj, <em className="text-brass">arranged with devotion</em>
            </h2>
            <p className="mt-6 max-w-xl text-lg text-sand/90">
              For decades, pilgrims from Udupi and the coast have trusted us with the journey of a lifetime. We look
              after every detail so you can focus on your worship.
            </p>
          </Reveal>
          <Stagger className="mt-8 grid gap-3 sm:grid-cols-2">
            {POINTS.map((p) => (
              <StaggerItem key={p} className="flex gap-3 text-sand">
                <Check size={18} className="mt-1 shrink-0 text-brass" /> {p}
              </StaggerItem>
            ))}
          </Stagger>

          {items.length > 0 && (
            <Stagger className="mt-10 divide-y divide-cream/10 border-y border-cream/10">
              {items.map((p) => (
                <StaggerItem key={p.slug}>
                  <Link href={`/packages/${p.slug}`} className="group flex items-center justify-between gap-4 py-4">
                    <span>
                      <span className="block font-serif text-2xl transition-colors group-hover:text-brass">{p.title}</span>
                      <span className="mt-1 flex items-center gap-1.5 text-sm text-sand/85">
                        <Clock size={13} /> {p.duration_days} days · {p.cities.join(" · ")}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3 text-right">
                      <span>
                        <span className="block text-xs text-sand/85">from</span>
                        <span className="font-serif text-2xl">{formatPrice(p.price)}</span>
                      </span>
                      <ArrowRight size={18} className="text-brass transition-transform duration-500 group-hover:translate-x-1" />
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          )}

          <Reveal className="mt-10 flex flex-wrap gap-4">
            <Button href="/packages/umrah-hajj">View all Umrah &amp; Hajj packages</Button>
            <CallbackButton variant="light">Talk to our Umrah desk</CallbackButton>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
