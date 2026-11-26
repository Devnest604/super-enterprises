"use client";

import { motion } from "motion/react";
import Image from "next/image";

import { EASE } from "@/components/motion/Reveal";

import AssistRow from "./AssistRow";
import HeroSearch from "./HeroSearch";
import { HERO_IMAGE } from "@/lib/images";
import { SITE } from "@/lib/site";

/**
 * The home hero: one still photo, the headline on its calm left side, and the
 * search as the main action. The only motion is one short fade and rise on load.
 */
export default function Hero({ destinations }) {
  return (
    <section className="relative isolate flex min-h-[100svh] items-end bg-espresso text-cream max-md:z-10 md:overflow-hidden">
      <Image
        src={HERO_IMAGE.src}
        alt={HERO_IMAGE.alt}
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-[60%_center]"
      />
      {/* Darken only behind the text and along the bottom, so the photo keeps its light */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-espresso/75 via-espresso/35 to-transparent" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-espresso/80 to-transparent" />

      <motion.div
        className="container-luxe w-full pb-8 pt-28 sm:pb-16 sm:pt-32"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
      >
        <p className="text-sm font-medium text-sand">{SITE.tagline}</p>
        <h1 className="mt-3 max-w-4xl text-[2.5rem] leading-[1.05] sm:mt-4 sm:text-6xl lg:text-[5rem]">
          Journeys arranged with care, from Udupi to the world
        </h1>
        <p className="mt-4 max-w-xl text-base text-cream/90 sm:mt-6 sm:text-lg">
          Holidays across India and abroad, air tickets, visas, passports and pilgrimages, arranged personally by
          Udupi&apos;s travel family for over three decades.
        </p>

        <HeroSearch destinations={destinations} />
        <div className="flex items-end justify-between gap-6">
          <AssistRow />
          {/* Names the place in the photo; clears the floating WhatsApp button */}
          <p className="hidden shrink-0 items-center gap-3 pb-3 text-sm text-cream/85 lg:flex lg:pr-20">
            <span aria-hidden="true" className="h-px w-8 bg-brass" />
            {HERO_IMAGE.label}
          </p>
        </div>
      </motion.div>
    </section>
  );
}
