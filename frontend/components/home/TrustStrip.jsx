import { Award, Landmark, ShieldCheck, Star } from "lucide-react";

import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { SITE } from "@/lib/site";

const ITEMS = [
  { icon: Landmark, title: "Since 1991", text: "Three decades of journeys" },
  { icon: ShieldCheck, title: "IATA accredited", text: "Direct airline ticketing" },
  { icon: Star, title: `${SITE.google.rating} on Google`, text: `From ${SITE.google.count} customer reviews`, href: SITE.mapsUrl },
  { icon: Award, title: "Udupi office", text: "Walk in, we are near the bus stand" },
];

export default function TrustStrip() {
  return (
    <section id="discover" className="border-b border-espresso/10 bg-cream">
      <Stagger className="container-luxe grid gap-x-6 gap-y-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {ITEMS.map(({ icon: I, title, text, href }) => {
          const body = (
            <>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brass/40 text-terracotta transition-colors duration-500 group-hover:bg-terracotta group-hover:text-cream">
                <I size={20} strokeWidth={1.6} />
              </span>
              <span>
                <span className="block font-serif text-xl leading-tight">{title}</span>
                <span className="block text-sm text-ink-muted">{text}</span>
              </span>
            </>
          );
          return (
            <StaggerItem key={title}>
              {href ? (
                <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4">
                  {body}
                </a>
              ) : (
                <div className="flex items-center gap-4">{body}</div>
              )}
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}
