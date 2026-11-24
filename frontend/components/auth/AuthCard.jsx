import Image from "next/image";

import { IMG } from "@/lib/images";

/** Two-column frame for the standalone auth pages (login, signup, reset…). */
export default function AuthCard({ eyebrow, title, intro, children, image = IMG.keralaHouseboat }) {
  return (
    <section className="container-luxe pb-20 pt-28 sm:pt-32">
      <div className="grid overflow-hidden rounded-[2.5rem] bg-white shadow-[0_40px_80px_-40px_rgba(43,33,27,0.45)] ring-1 ring-espresso/8 lg:grid-cols-[1fr_1.1fr]">
        <div className="relative hidden min-h-[36rem] lg:block">
          <Image src={image} alt="" fill sizes="45vw" className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/10 to-transparent" />
          <p className="absolute bottom-10 left-10 right-10 font-serif text-3xl leading-snug text-cream">
            “Journeys arranged with care, from Udupi to the world.”
          </p>
        </div>
        <div className="p-8 sm:p-12 lg:p-14">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="mt-3 text-4xl sm:text-5xl">{title}</h1>
          {intro && <p className="mt-3 text-ink-muted">{intro}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </section>
  );
}
