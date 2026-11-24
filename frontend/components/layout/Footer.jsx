import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";

import { SERVICES_NAV, SITE, whatsappLink } from "@/lib/site";

import CurrentYear from "./CurrentYear";

export default function Footer() {
  return (
    <footer className="grain mt-auto bg-espresso text-sand">
      <div className="container-luxe py-20">
        <div className="grid gap-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <p className="font-serif text-3xl text-cream">Super Enterprises</p>
            <p className="eyebrow mt-2">Tours & Travels · Udupi</p>
            <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-sand/80">
              {SITE.tagline}. IATA-accredited air ticketing, visas, Umrah &amp; Hajj and curated holidays,
              arranged personally for over three decades.
            </p>
          </div>

          <FooterCol title="Explore">
            <FooterLink href="/packages/umrah-hajj">Umrah &amp; Hajj</FooterLink>
            <FooterLink href="/packages/india">India Packages</FooterLink>
            <FooterLink href="/about">About Us</FooterLink>
            <FooterLink href="/contact">Contact</FooterLink>
            <FooterLink href="/privacy">Privacy Policy</FooterLink>
            <FooterLink href="/terms">Terms</FooterLink>
          </FooterCol>

          <FooterCol title="Services">
            {SERVICES_NAV.map((s) => (
              <FooterLink key={s.slug} href={`/services/${s.slug}`}>
                {s.title}
              </FooterLink>
            ))}
          </FooterCol>

          <FooterCol title="Visit us">
            <p className="flex gap-3 text-[0.95rem] text-sand/80">
              <MapPin size={18} className="mt-1 shrink-0 text-brass" />
              <span>
                {SITE.address.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </span>
            </p>
            <p className="flex gap-3 text-[0.95rem] text-sand/80">
              <Phone size={18} className="mt-1 shrink-0 text-brass" />
              <span>
                {[...SITE.mobiles, ...SITE.landlines].map((n) => (
                  <a key={n} href={`tel:${n.replace(/\s/g, "")}`} className="block hover:text-cream">
                    {n}
                  </a>
                ))}
              </span>
            </p>
            <p className="flex gap-3 text-[0.95rem] text-sand/80">
              <Mail size={18} className="mt-1 shrink-0 text-brass" />
              <a href={`mailto:${SITE.email}`} className="hover:text-cream">
                {SITE.email}
              </a>
            </p>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-sm font-semibold text-brass hover:text-cream"
            >
              Chat on WhatsApp →
            </a>
          </FooterCol>
        </div>

        <div className="rule-brass mt-16 opacity-40" />
        <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-sand/60 sm:flex-row">
          <p>© <CurrentYear /> Super Enterprises, Udupi. All rights reserved.</p>
          <p>Serving travellers since {SITE.founded}</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }) {
  return (
    <div>
      <p className="eyebrow">{title}</p>
      <div className="mt-5 flex flex-col gap-2.5">{children}</div>
    </div>
  );
}

function FooterLink({ href, children }) {
  return (
    <Link href={href} className="text-[0.95rem] text-sand/80 transition hover:translate-x-1 hover:text-cream">
      {children}
    </Link>
  );
}
