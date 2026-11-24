import { ArrowUpRight, ExternalLink, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";

import ContactForm from "@/components/forms/ContactForm";
import Reveal from "@/components/motion/Reveal";
import Button from "@/components/ui/Button";
import OfficePhoto from "@/components/ui/OfficePhoto";
import PageHeader from "@/components/ui/PageHeader";
import SocialLinks from "@/components/ui/SocialLinks";
import { directionsUrl, SITE, whatsappLink } from "@/lib/site";

export const metadata = {
  title: "Contact Us",
  description:
    "Visit, call or write to Super Enterprises at Rehman Commercial Centre, near the Service Bus Stand, Udupi.",
};

const tel = (n) => `tel:${n.startsWith("0") ? n : `+91${n}`}`.replace(/\s/g, "");

export default function ContactPage() {
  // Coordinates (from the agency's Google listing) make the embed drop a pin on the office itself.
  const mapSrc = `https://maps.google.com/maps?q=${SITE.geo.lat},${SITE.geo.lng}&z=17&output=embed`;

  // The quickest ways to reach the desk, in the order most customers use them.
  const channels = [
    { icon: Phone, label: "Call the desk", value: `+91 ${SITE.mobiles[0]}`, href: tel(SITE.mobiles[0]) },
    { icon: MessageCircle, label: "WhatsApp", value: `+91 ${SITE.mobiles[0]}`, href: whatsappLink(), external: true },
    { icon: Mail, label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Come and say hello"
        intro="Walk into our office near the Service Bus Stand, call or write to us. We answer every message personally."
        image={SITE.officePhoto}
        imagePosition="50% 45%"
        crumbs={[{ label: "Contact" }]}
      />

      <section className="container-luxe relative z-10 -mt-10 pb-20 sm:-mt-14 sm:pb-28">
        <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-[0_40px_80px_-40px_rgba(43,33,27,0.5)] ring-1 ring-espresso/8 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Reach us: one dark panel, like the agency's business card */}
          <aside className="grain relative bg-espresso p-8 text-cream sm:p-10 lg:p-12">
            <p className="eyebrow">Reach us</p>
            <h2 className="mt-3 text-4xl leading-tight">Talk to a person, not a call centre</h2>
            <p className="mt-4 max-w-sm text-sand/90">
              The same family has answered these phones since {SITE.founded}. Tell us where you want to go and we will
              take it from there.
            </p>

            <ul className="mt-10 space-y-2">
              {channels.map(({ icon: I, label, value, href, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group -mx-4 flex items-center gap-4 rounded-2xl px-4 py-3.5 transition duration-300 hover:bg-cream/8"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cream/10 text-brass ring-1 ring-cream/15 transition duration-300 group-hover:bg-terracotta group-hover:text-cream group-hover:ring-terracotta">
                      <I size={20} strokeWidth={1.7} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-sand/85">{label}</span>
                      <span className="mt-0.5 block truncate text-lg text-cream">{value}</span>
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="shrink-0 text-sand/60 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cream"
                    />
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-8 grid gap-8 border-t border-cream/15 pt-8 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sand/85">Office</p>
                <address className="mt-3 not-italic leading-relaxed text-cream">
                  {SITE.address.map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                </address>
                <a
                  href={directionsUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brass hover:text-cream"
                >
                  <Navigation size={15} /> Get directions
                </a>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sand/85">Other numbers</p>
                <ul className="mt-3 space-y-1">
                  {[SITE.mobiles[1], ...SITE.landlines].map((n) => (
                    <li key={n}>
                      <a href={tel(n)} className="text-cream/95 hover:text-brass">
                        {n.startsWith("0") ? `(${n.slice(0, 4)}) ${n.slice(5)}` : `+91 ${n}`}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-10 flex items-center gap-4 border-t border-cream/15 pt-8">
              <p className="text-sm font-semibold text-sand/90">Follow us</p>
              <SocialLinks />
            </div>
          </aside>

          {/* The form */}
          <div className="p-8 sm:p-10 lg:p-14">
            <p className="eyebrow">Write to us</p>
            <h2 className="mt-3 text-4xl leading-tight">Send a message</h2>
            <p className="mb-8 mt-3 max-w-lg text-ink-muted">
              Planning a holiday, a visa or a ticket? Share a few details and we will reply within one working day.
            </p>
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Visit: the office and the map side by side, the same height */}
      <section className="bg-sand/45 py-20 sm:py-28">
        <div className="container-luxe">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Visit the office</p>
              <h2 className="mt-3 max-w-xl text-4xl sm:text-5xl">Near the Service Bus Stand, Udupi</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href={directionsUrl()} target="_blank" rel="noopener noreferrer">
                <Navigation size={16} /> Get directions
              </Button>
              <Button href={SITE.mapsUrl} variant="outline" target="_blank" rel="noopener noreferrer">
                Open in Google Maps <ExternalLink size={16} />
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="mt-12 grid gap-5 lg:grid-cols-[1fr_1.6fr]">
            <figure className="relative min-h-[22rem] overflow-hidden rounded-[2rem] bg-sand shadow-[0_30px_60px_-35px_rgba(43,33,27,0.5)] ring-1 ring-espresso/8">
              <OfficePhoto sizes="(min-width: 1024px) 36vw, 90vw" position="50% 40%" />
              <figcaption className="absolute left-5 top-5 rounded-full bg-cream/95 px-4 py-1.5 text-xs font-semibold text-espresso shadow">
                Our front desk
              </figcaption>
            </figure>
            <div className="relative min-h-[26rem] overflow-hidden rounded-[2rem] bg-sand shadow-[0_30px_60px_-35px_rgba(43,33,27,0.5)] ring-1 ring-espresso/8">
              <iframe
                title="Map showing the Super Enterprises office, Udupi"
                src={mapSrc}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <p className="pointer-events-none absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-2xl bg-cream/95 px-4 py-3 text-sm shadow-lg backdrop-blur sm:right-auto">
                <MapPin size={18} className="shrink-0 text-terracotta" />
                <span>
                  <span className="block font-semibold">{SITE.name}</span>
                  <span className="block text-ink-muted">
                    {SITE.address[0]}, {SITE.address[1].toLowerCase()}
                  </span>
                </span>
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
