import { Award, HeartHandshake, Landmark, ShieldCheck } from "lucide-react";

import { Stagger, StaggerItem } from "@/components/motion/Reveal";

const ITEMS = [
  { icon: Landmark, title: "Since 1991", text: "Three decades of journeys" },
  { icon: ShieldCheck, title: "IATA accredited", text: "Direct airline ticketing" },
  { icon: HeartHandshake, title: "Personal service", text: "One team, start to finish" },
  { icon: Award, title: "Udupi office", text: "Walk in, we are near the bus stand" },
];

export default function TrustStrip() {
  return (
    <section id="discover" className="border-b border-espresso/10 bg-cream">
      <Stagger className="container-luxe grid grid-cols-2 gap-y-8 py-10 lg:grid-cols-4">
        {ITEMS.map(({ icon: I, title, text }) => (
          <StaggerItem key={title} className="flex items-center gap-4 px-2">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brass/40 text-terracotta">
              <I size={20} strokeWidth={1.6} />
            </span>
            <span>
              <span className="block font-serif text-xl leading-tight">{title}</span>
              <span className="block text-sm text-ink-muted">{text}</span>
            </span>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
