import { ArrowRight, Briefcase, Compass, UsersRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import Reveal from "@/components/motion/Reveal";
import Button from "@/components/ui/Button";
import { IMG } from "@/lib/images";

const OPTIONS = [
  { type: "custom", icon: Compass, title: "Custom trip", text: "Your route, your pace, your hotels." },
  { type: "group", icon: UsersRound, title: "Group trip", text: "Families, friends, schools and clubs of 6 or more." },
  { type: "business", icon: Briefcase, title: "Business trip", text: "Meetings, conferences and incentive travel." },
];

/** The "build your own trip" box: home page and the foot of every package listing. */
export default function TripBand({ title = "Didn't find the right package?", className = "" }) {
  return (
    <section className={`container-luxe ${className}`}>
      <Reveal>
        <div className="grain relative isolate overflow-hidden rounded-[2.5rem] bg-espresso text-cream">
          <Image src={IMG.travelPlanning} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-20" />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-r from-espresso via-espresso/90 to-espresso/60"
          />
          <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:p-16">
            <div>
              <p className="eyebrow">Plan my trip</p>
              <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{title}</h2>
              <p className="mt-5 max-w-md text-lg text-sand/90">
                Tell us where, when and who is coming. We build the trip around you and send a day-by-day plan with a
                clear price, usually within a working day.
              </p>
              <Button href="/plan-my-trip" size="lg" variant="cream" className="mt-8">
                Build my trip
              </Button>
            </div>
            <ul className="grid gap-3">
              {OPTIONS.map(({ type, icon: I, title: t, text }) => (
                <li key={type}>
                  <Link
                    href={`/plan-my-trip?type=${type}`}
                    className="group flex items-center gap-5 rounded-3xl bg-cream/[0.07] p-5 ring-1 ring-cream/12 transition duration-500 ease-luxe hover:-translate-y-0.5 hover:bg-cream/[0.12] hover:ring-brass/50"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-terracotta text-cream transition-transform duration-500 ease-luxe group-hover:scale-110">
                      <I size={20} strokeWidth={1.7} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-serif text-2xl">{t}</span>
                      <span className="block text-sm text-sand/90">{text}</span>
                    </span>
                    <ArrowRight
                      size={18}
                      className="shrink-0 text-brass transition-transform duration-500 ease-luxe group-hover:translate-x-1"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
