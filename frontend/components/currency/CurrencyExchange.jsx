"use client";

import { ArrowDownUp, MessageCircle, Phone } from "lucide-react";
import { animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { EASE } from "@/components/motion/Reveal";
import Button from "@/components/ui/Button";
import { SITE, whatsappLink } from "@/lib/site";

const INR = { code: "INR", name: "Indian Rupee", country: "India", symbol: "₹" };
const QUICK = { INR: [10000, 25000, 50000, 100000], foreign: [100, 250, 500, 1000] };

const fmt = (n, digits = 2) =>
  new Intl.NumberFormat("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
const rupees = (n) => `₹${fmt(n)}`;
const shortDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

/** Keep digits and one decimal point, at most 2 decimals and 9 whole digits. */
function cleanAmount(raw) {
  const [whole = "", ...rest] = raw.replace(/[^\d.]/g, "").split(".");
  const dec = rest.join("").slice(0, 2);
  return whole.slice(0, 9) + (raw.includes(".") ? `.${dec}` : "");
}

/** A number that glides to each new value (instant under reduced motion). */
function Tween({ value }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduce) return;
    const controls = animate(from.current, value, {
      duration: 0.6,
      ease: EASE,
      onUpdate: (v) => {
        from.current = v;
        setShown(v);
      },
    });
    return () => controls.stop();
  }, [value, reduce]);
  return <>{fmt(reduce ? value : shown)}</>;
}

/**
 * Converter and rate board. `mode` is what the customer does: "buy" foreign
 * currency with rupees (our selling rate) or "sell" it back for rupees (our
 * buying rate). Rates come from the admin's board, in rupees per unit.
 */
export default function CurrencyExchange({ currencies }) {
  const [code, setCode] = useState(currencies[0]?.code);
  const [mode, setMode] = useState("buy");
  const [amount, setAmount] = useState("50000");
  const [turns, setTurns] = useState(0);
  const converterRef = useRef(null);

  const cur = currencies.find((c) => c.code === code) ?? currencies[0];
  if (!cur) return <EmptyBoard />;

  const buying = mode === "buy";
  const rate = buying ? cur.sell : cur.buy;
  const value = Number(amount) || 0;
  const result = buying ? value / rate : value * rate;
  const from = buying ? INR : cur;
  const to = buying ? cur : INR;
  const quick = buying ? QUICK.INR : QUICK.foreign;
  const latest = currencies.reduce((a, c) => (c.updated_at > a ? c.updated_at : a), currencies[0].updated_at);

  const swap = () => {
    setMode(buying ? "sell" : "buy");
    setTurns((t) => t + 1);
    setAmount(buying ? "500" : "50000");
  };
  const pickFromBoard = (c) => {
    setCode(c.code);
    if (window.matchMedia("(max-width: 1023px)").matches)
      converterRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const waText = buying
    ? `Hello Super Enterprises, I would like to buy ${fmt(result)} ${cur.code} (about ${rupees(value)} at ${rupees(rate)} per ${cur.code}). Is it available?`
    : `Hello Super Enterprises, I would like to sell ${fmt(value)} ${cur.code} (about ${rupees(result)} at ${rupees(rate)} per ${cur.code}).`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
      {/* Converter */}
      <section
        ref={converterRef}
        aria-labelledby="converter-title"
        className="scroll-mt-28 rounded-[2rem] bg-white p-6 shadow-[0_40px_80px_-40px_rgba(43,33,27,0.5)] ring-1 ring-espresso/8 sm:p-10"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="converter-title" className="text-3xl sm:text-4xl">
            Convert
          </h2>
          <div
            role="radiogroup"
            aria-label="What would you like to do?"
            className="relative flex rounded-full bg-sand/50 p-1 text-sm font-semibold"
          >
            {[
              ["buy", "Buy currency"],
              ["sell", "Sell currency"],
            ].map(([m, label]) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => mode !== m && swap()}
                className={`relative rounded-full px-4 py-2 transition-colors duration-300 ${mode === m ? "text-cream" : "text-ink-muted hover:text-espresso"}`}
              >
                {mode === m && (
                  <motion.span
                    layoutId="mode-pill"
                    transition={{ duration: 0.45, ease: EASE }}
                    className="absolute inset-0 rounded-full bg-espresso"
                  />
                )}
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Pay → receive */}
        <div className="relative mt-8">
          <label className="block rounded-3xl bg-cream/70 p-5 ring-1 ring-espresso/8 transition focus-within:ring-2 focus-within:ring-terracotta sm:p-6">
            <span className="text-sm text-ink-muted">You give</span>
            <span className="mt-2 flex items-center gap-4">
              <span className="font-serif text-4xl text-ink-muted sm:text-5xl">{from.symbol}</span>
              <input
                inputMode="decimal"
                autoComplete="off"
                value={amount}
                onChange={(e) => setAmount(cleanAmount(e.target.value))}
                aria-label={`Amount in ${from.name}`}
                className="w-full min-w-0 bg-transparent font-serif text-4xl leading-none outline-none lining-nums sm:text-5xl"
              />
              <CurrencyTag c={from} />
            </span>
          </label>

          <div className="relative z-10 -my-4 flex justify-center">
            <motion.button
              type="button"
              onClick={swap}
              animate={{ rotate: turns * 180 }}
              transition={{ duration: 0.5, ease: EASE }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              aria-label={buying ? "Switch to selling currency for rupees" : "Switch to buying currency with rupees"}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-terracotta text-cream shadow-[0_12px_24px_-10px_rgba(181,86,47,0.8)] ring-4 ring-white"
            >
              <ArrowDownUp size={20} />
            </motion.button>
          </div>

          <div className="rounded-3xl bg-espresso p-5 text-cream sm:p-6" aria-live="polite">
            <span className="text-sm text-sand/90">You receive</span>
            <span className="mt-2 flex items-center gap-4">
              <span className="font-serif text-4xl text-brass sm:text-5xl">{to.symbol}</span>
              <span className="w-full min-w-0 truncate font-serif text-4xl leading-none lining-nums sm:text-5xl">
                <Tween value={result} />
              </span>
              <CurrencyTag c={to} dark />
            </span>
          </div>
        </div>

        <p className="mt-5 text-sm text-ink-muted">
          1 {cur.code} = <span className="font-semibold text-espresso lining-nums">{rupees(rate)}</span>, our{" "}
          {buying ? "selling" : "buying"} rate.
        </p>

        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Quick amounts">
          {quick.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setAmount(String(q))}
              aria-pressed={value === q}
              className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition duration-300 lining-nums ${value === q ? "bg-espresso text-cream ring-espresso" : "bg-white text-ink-muted ring-espresso/12 hover:-translate-y-0.5 hover:text-espresso hover:ring-espresso/30"}`}
            >
              {from.symbol}
              {fmt(q, 0)}
            </button>
          ))}
        </div>

        <fieldset className="mt-8 border-t border-espresso/10 pt-6">
          <legend className="sr-only">Foreign currency</legend>
          <p aria-hidden="true" className="text-sm text-ink-muted">
            Foreign currency
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {currencies.map((c) => {
              const on = c.code === cur.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCode(c.code)}
                  className={`relative flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-semibold transition-colors duration-300 ${on ? "text-cream" : "text-espresso ring-1 ring-espresso/12 hover:ring-espresso/30"}`}
                >
                  {on && (
                    <motion.span
                      layoutId="currency-pill"
                      transition={{ duration: 0.45, ease: EASE }}
                      className="absolute inset-0 rounded-full bg-terracotta"
                    />
                  )}
                  <span
                    className={`relative flex h-7 w-7 items-center justify-center rounded-full font-serif ${on ? "bg-cream/20" : "bg-sand/60"}`}
                  >
                    {c.symbol || c.code[0]}
                  </span>
                  <span className="relative">{c.code}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button href={whatsappLink(waText)} target="_blank" rel="noopener noreferrer" className="flex-1">
            <MessageCircle size={18} /> Reserve on WhatsApp
          </Button>
          <Button href={`tel:${SITE.primaryPhone}`} variant="outline" className="flex-1">
            <Phone size={16} /> Call the desk
          </Button>
        </div>
      </section>

      {/* Rate board */}
      <section
        aria-labelledby="board-title"
        className="grain relative self-start overflow-hidden rounded-[2rem] bg-espresso p-6 text-cream sm:p-10"
      >
        <p className="text-sm text-sand/90">Rates for one unit, in rupees</p>
        <h2 id="board-title" className="mt-2 text-3xl sm:text-4xl">
          Today&rsquo;s board
        </h2>
        <p className="mt-2 text-sm text-sand/85">Last updated {shortDate(latest)}</p>

        <div className="mt-8 grid grid-cols-[1fr_auto_auto] gap-x-5 border-b border-cream/12 pb-3 text-xs font-semibold text-sand/85 sm:gap-x-8">
          <span>Currency</span>
          <span className="w-20 text-right">We buy</span>
          <span className="w-20 text-right">We sell</span>
        </div>
        <ul className="mt-2 space-y-1">
          {currencies.map((c) => {
            const on = c.code === cur.code;
            return (
              <li key={c.code}>
                <button
                  type="button"
                  onClick={() => pickFromBoard(c)}
                  aria-pressed={on}
                  aria-label={`${c.name}: we buy at ${rupees(c.buy)}, we sell at ${rupees(c.sell)}. Use in the converter.`}
                  className="relative -mx-3 grid w-[calc(100%+1.5rem)] grid-cols-[1fr_auto_auto] items-center gap-x-5 rounded-2xl px-3 py-3.5 text-left transition-colors duration-300 hover:bg-cream/6 sm:gap-x-8"
                >
                  {on && (
                    <motion.span
                      layoutId="board-row"
                      transition={{ duration: 0.45, ease: EASE }}
                      className="absolute inset-0 rounded-2xl bg-cream/10 ring-1 ring-brass/40"
                    />
                  )}
                  <span className="relative flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-serif text-base transition-colors duration-500 ${on ? "bg-terracotta text-cream" : "bg-cream/10 text-brass"}`}
                    >
                      {c.symbol || c.code[0]}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold">{c.code}</span>
                      <span className="block truncate text-sm text-sand/85">{c.name}</span>
                    </span>
                  </span>
                  <span className="relative w-20 text-right lining-nums text-sand">{fmt(c.buy)}</span>
                  <span className="relative w-20 text-right font-semibold lining-nums">{fmt(c.sell)}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 border-t border-cream/12 pt-5 text-sm leading-relaxed text-sand/85">
          <strong className="font-semibold text-cream">We sell</strong> is what you pay for one unit when you buy
          currency for your trip. <strong className="font-semibold text-cream">We buy</strong> is what we pay when you
          bring currency back. Rates can move during the day; the desk confirms the final rate when you reserve.
        </p>
      </section>
    </div>
  );
}

function CurrencyTag({ c, dark = false }) {
  return (
    <span
      title={c.name}
      className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold tracking-wide ${dark ? "bg-terracotta text-cream" : "bg-white ring-1 ring-espresso/10"}`}
    >
      {c.code}
    </span>
  );
}

function EmptyBoard() {
  return (
    <div className="rounded-[2rem] bg-white p-10 text-center ring-1 ring-espresso/8">
      <h2 className="text-3xl">Rates are on their way</h2>
      <p className="mx-auto mt-3 max-w-md text-ink-muted">
        Today&rsquo;s rates are not online yet. Call or WhatsApp the desk and we will quote you straight away.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button
          href={whatsappLink("Hello Super Enterprises, could you share today's currency rates?")}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={18} /> Ask on WhatsApp
        </Button>
        <Button href={`tel:${SITE.primaryPhone}`} variant="outline">
          <Phone size={16} /> Call the desk
        </Button>
      </div>
    </div>
  );
}
