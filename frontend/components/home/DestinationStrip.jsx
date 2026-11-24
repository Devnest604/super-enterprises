import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import SectionHeading from "@/components/ui/SectionHeading";
import { DESTINATION_TILES } from "@/lib/images";

/** Endlessly drifting row of destination arches; pauses on hover/focus. */
export default function DestinationStrip() {
  const tiles = [...DESTINATION_TILES, ...DESTINATION_TILES];
  return (
    <section className="overflow-hidden bg-sand/50 py-24 sm:py-28">
      <div className="container-luxe">
        <SectionHeading
          align="center"
          eyebrow="Where we take you"
          title="From the backwaters of home to cities across the world"
        />
      </div>
      <div className="group/strip fade-x relative mt-14">
        <div className="flex w-max animate-[marquee_60s_linear_infinite] gap-6 pl-6 group-hover/strip:[animation-play-state:paused] group-focus-within/strip:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:overflow-x-auto">
          {tiles.map((t, i) => (
            <Link
              key={`${t.title}-${i}`}
              href={t.href}
              aria-hidden={i >= DESTINATION_TILES.length ? "true" : undefined}
              tabIndex={i >= DESTINATION_TILES.length ? -1 : undefined}
              className="group arch relative block aspect-[3/4] w-60 shrink-0 sm:w-72"
            >
              <Image src={t.img} alt="" fill sizes="300px" className="object-cover transition-transform duration-[1.4s] ease-luxe group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-cream">
                <span className="font-serif text-2xl leading-tight">{t.title}</span>
                <ArrowUpRight size={20} className="shrink-0 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
