import { BadgeCheck, CalendarClock, FileText } from "lucide-react";

import CurrencyExchange from "@/components/currency/CurrencyExchange";
import Reveal from "@/components/motion/Reveal";
import PageHeader from "@/components/ui/PageHeader";
import { getCurrencies } from "@/lib/data";
import { IMG } from "@/lib/images";

export const metadata = {
  title: "Currency Exchange",
  description:
    "Today's rates for the US dollar, UAE dirham, Saudi riyal and more at Super Enterprises, Udupi. Convert between rupees and foreign currency and reserve on WhatsApp.",
};

// A real sequence: what happens from checking the rate to collecting the notes.
const STEPS = [
  {
    icon: CalendarClock,
    title: "Check today's rate",
    text: "Use the converter to see what your amount comes to at the rate on our board.",
  },
  {
    icon: BadgeCheck,
    title: "Reserve with the desk",
    text: "Send it on WhatsApp or call. We confirm the rate and keep the notes ready for you.",
  },
  {
    icon: FileText,
    title: "Collect at the office",
    text: "Bring your passport and travel ticket. We tell you beforehand if your amount needs anything else.",
  },
];

export default async function CurrencyExchangePage() {
  const currencies = await getCurrencies();
  return (
    <>
      <PageHeader
        eyebrow="Currency exchange"
        title="Foreign currency for your journey"
        intro="Buy dollars, dirhams, riyals and more before you fly, or change what is left when you come home, at the rates on our board."
        image={IMG.globe}
        crumbs={[{ label: "Currency exchange" }]}
      />

      <section className="container-luxe relative z-10 -mt-10 pb-20 sm:-mt-14 sm:pb-24">
        <CurrencyExchange currencies={currencies} />
      </section>

      <section className="border-t border-espresso/10 bg-sand/35">
        <div className="container-luxe py-20 sm:py-24">
          <Reveal>
            <h2 className="max-w-2xl text-4xl sm:text-5xl">How it works</h2>
          </Reveal>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {STEPS.map(({ icon: I, title, text }, n) => (
              <Reveal key={title} as="li" delay={n * 0.08} className="flex gap-5">
                <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-terracotta ring-1 ring-espresso/10">
                  <I size={22} strokeWidth={1.6} />
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-espresso text-xs font-semibold text-cream">
                    {n + 1}
                  </span>
                </span>
                <div>
                  <h3 className="text-2xl">{title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
          <p className="mt-14 max-w-3xl text-sm leading-relaxed text-ink-muted">
            Rates shown are a guide and can change during the day. The rate you get is the one the desk confirms when
            you reserve.
          </p>
        </div>
      </section>
    </>
  );
}
