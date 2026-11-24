import Image from "next/image";
import Link from "next/link";

import Reveal from "@/components/motion/Reveal";

/** Dark, image-backed header for inner pages; the site header sits transparent over it. */
export default function PageHeader({ eyebrow, title, intro, image, imagePosition = "center", crumbs = [], children }) {
  return (
    <section className="grain relative isolate overflow-hidden bg-espresso text-cream">
      {image && (
        <Image src={image} alt="" fill priority sizes="100vw" className="-z-20 object-cover opacity-55" style={{ objectPosition: imagePosition }} />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-espresso/70 via-espresso/40 to-espresso/90" />
      <div className="container-luxe pb-16 pt-36 sm:pb-20 sm:pt-44">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6 text-xs uppercase tracking-[0.2em] text-sand/90">
            <Link href="/" className="hover:text-cream">
              Home
            </Link>
            {crumbs.map((c) => (
              <span key={c.label}>
                <span className="mx-2 text-brass">/</span>
                {c.href ? (
                  <Link href={c.href} className="hover:text-cream">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-cream">{c.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <Reveal>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="mt-4 max-w-4xl text-5xl sm:text-6xl lg:text-7xl">{title}</h1>
          {intro && <p className="mt-6 max-w-2xl text-lg text-sand/95">{intro}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
