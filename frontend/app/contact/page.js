import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import ContactForm from "@/components/forms/ContactForm";
import Reveal, { Stagger, StaggerItem } from "@/components/motion/Reveal";
import PageHeader from "@/components/ui/PageHeader";
import { IMG } from "@/lib/images";
import { SITE, whatsappLink } from "@/lib/site";

export const metadata = {
  title: "Contact Us",
  description: "Visit, call or write to Super Enterprises at Rehman Commercial Centre, near the Service Bus Stand, Udupi.",
};

export default function ContactPage() {
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&z=16&output=embed`;
  const cards = [
    { icon: MapPin, title: "Visit", lines: SITE.address },
    {
      icon: Phone,
      title: "Call",
      lines: [...SITE.mobiles, ...SITE.landlines],
      href: (l) => `tel:${l.replace(/\s/g, "")}`,
    },
    { icon: Mail, title: "Email", lines: [SITE.email], href: (l) => `mailto:${l}` },
    { icon: MessageCircle, title: "WhatsApp", lines: [`+91 ${SITE.mobiles[0]}`], href: () => whatsappLink(), external: true },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Come and say hello"
        intro="Walk into our office near the Service Bus Stand, call, or write to us — we answer every message personally."
        image={IMG.goaHuts}
        crumbs={[{ label: "Contact" }]}
      />

      <section className="container-luxe py-16 sm:py-24">
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ icon: I, title, lines, href, external }) => (
            <StaggerItem key={title} className="rounded-[1.75rem] bg-white/60 p-7 ring-1 ring-espresso/8">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-terracotta/10 text-terracotta">
                <I size={20} strokeWidth={1.6} />
              </span>
              <h2 className="mt-5 text-2xl">{title}</h2>
              <div className="mt-2 space-y-0.5 text-[0.95rem] text-ink-muted">
                {lines.map((l) =>
                  href ? (
                    <a key={l} href={href(l)} className="block hover:text-terracotta" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      {l}
                    </a>
                  ) : (
                    <p key={l}>{l}</p>
                  ),
                )}
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="mt-16 grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <Reveal className="rounded-[2rem] bg-white p-8 shadow-[0_30px_60px_-35px_rgba(43,33,27,0.45)] ring-1 ring-espresso/8 sm:p-10">
            <p className="eyebrow">Write to us</p>
            <h2 className="mb-8 mt-3 text-4xl">Send a message</h2>
            <ContactForm />
          </Reveal>
          <Reveal delay={0.15} className="arch relative min-h-[26rem] overflow-hidden bg-sand">
            <iframe
              title="Map to Super Enterprises, Udupi"
              src={mapSrc}
              className="absolute inset-0 h-full w-full border-0 grayscale-[30%] sepia-[15%]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
