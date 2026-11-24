"use client";

import { ArrowDown, Search } from "lucide-react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { EASE } from "@/components/motion/Reveal";
import { HERO_SLIDES } from "@/lib/images";
import { SITE } from "@/lib/site";

const HEADLINE = ["Journeys", "arranged", "with care,", "from Udupi", "to the world."];
const SLIDE_MS = 6500;

export default function Hero() {
  const ref = useRef(null);
  const [index, setIndex] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % HERO_SLIDES.length), SLIDE_MS);
    return () => clearInterval(t);
  }, []);

  const slide = HERO_SLIDES[index];

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-espresso text-cream">
      <motion.div style={{ y }} className="absolute inset-0 -z-20">
        <AnimatePresence initial={false}>
          <motion.div
            key={slide.src}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
          >
            <motion.div
              className="absolute inset-0"
              initial={{ scale: 1.14 }}
              animate={{ scale: 1 }}
              transition={{ duration: SLIDE_MS / 1000 + 1.6, ease: "linear" }}
            >
              <Image src={slide.src} alt={slide.alt} fill priority={index === 0} sizes="100vw" className="object-cover" />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso via-espresso/45 to-espresso/30" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-espresso/60 to-transparent" />

      <motion.div style={{ opacity: fade }} className="container-luxe w-full pb-16 pt-32 sm:pb-20">
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
        >
          {SITE.tagline}
        </motion.p>
        <h1 className="mt-6 max-w-5xl text-[3.1rem] leading-[1.02] sm:text-7xl lg:text-[6.4rem]">
          {HEADLINE.map((word, i) => (
            <span key={word} className="mr-[0.22em] inline-block overflow-hidden pb-2 align-bottom">
              <motion.span
                className={`inline-block ${i === 2 ? "italic text-brass" : ""}`}
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.35 + i * 0.12 }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p
          className="mt-6 max-w-xl text-lg text-sand/90"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 1.1 }}
        >
          Umrah &amp; Hajj, India holidays, air tickets and visas — arranged personally by Udupi&apos;s travel
          family for over three decades.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 1.3 }}
        >
          <HeroSearch />
        </motion.div>

        <div className="mt-10 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3" role="tablist" aria-label="Featured destinations">
            {HERO_SLIDES.map((s, i) => (
              <button
                key={s.src}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={s.label}
                onClick={() => setIndex(i)}
                className="group flex items-center gap-2 py-2"
              >
                <span className={`h-px transition-all duration-700 ease-luxe ${i === index ? "w-12 bg-brass" : "w-6 bg-cream/40 group-hover:bg-cream"}`} />
                <span className={`hidden text-xs uppercase tracking-[0.2em] sm:inline ${i === index ? "text-cream" : "text-cream/50"}`}>
                  {s.label}
                </span>
              </button>
            ))}
          </div>
          <a href="#discover" className="hidden items-center gap-2 text-xs uppercase tracking-[0.25em] text-sand/80 hover:text-cream md:flex">
            Scroll <ArrowDown size={14} className="animate-bounce motion-reduce:animate-none" />
          </a>
        </div>
      </motion.div>
    </section>
  );
}

const DURATIONS = [
  { label: "Any length", value: "" },
  { label: "Short break (1–4 days)", value: "1-4" },
  { label: "A week (5–8 days)", value: "5-8" },
  { label: "Longer (9+ days)", value: "9-" },
];

function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [days, setDays] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (days) params.set("days", days);
    const base = category ? `/packages/${category}` : "/packages";
    router.push(params.size ? `${base}?${params}` : base);
  };

  const field = "w-full bg-transparent py-1 text-base text-espresso outline-none placeholder:text-ink-muted/70";
  const label = "text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-brass";

  return (
    <form
      onSubmit={submit}
      role="search"
      className="mt-10 grid max-w-4xl gap-1 rounded-[1.75rem] bg-cream/95 p-2 shadow-2xl backdrop-blur md:grid-cols-[1.4fr_1fr_1fr_auto] md:rounded-full"
    >
      <label className="block rounded-full px-5 py-2.5 md:border-r md:border-espresso/10">
        <span className={label}>Where to?</span>
        <input className={field} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kerala, Makkah, Kashmir…" />
      </label>
      <label className="block rounded-full px-5 py-2.5 md:border-r md:border-espresso/10">
        <span className={label}>Journey</span>
        <select className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All journeys</option>
          <option value="umrah-hajj">Umrah &amp; Hajj</option>
          <option value="india">India holidays</option>
        </select>
      </label>
      <label className="block rounded-full px-5 py-2.5">
        <span className={label}>Duration</span>
        <select className={field} value={days} onChange={(e) => setDays(e.target.value)}>
          {DURATIONS.map((d) => (
            <option key={d.label} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="flex h-14 items-center justify-center gap-2 rounded-full bg-terracotta px-8 font-semibold text-cream transition-colors duration-500 hover:bg-terracotta-deep"
      >
        <Search size={18} /> Search
      </button>
    </form>
  );
}
