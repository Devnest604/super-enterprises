"use client";

import { motion } from "motion/react";
import { useState } from "react";

import { EASE } from "@/components/motion/Reveal";

import ArticleCard from "./ArticleCard";

const TABS = [
  ["", "All"],
  ["guide", "Guides"],
  ["news", "News"],
];

/** Every published guide and news update, filtered on the client. */
export default function GuidesList({ articles }) {
  const [kind, setKind] = useState("");
  const shown = kind ? articles.filter((a) => a.kind === kind) : articles;
  return (
    <div>
      <div role="tablist" aria-label="Show" className="inline-flex rounded-full bg-sand/50 p-1 text-sm font-semibold">
        {TABS.map(([k, label]) => (
          <button
            key={k || "all"}
            type="button"
            role="tab"
            aria-selected={kind === k}
            onClick={() => setKind(k)}
            className={`relative rounded-full px-5 py-2 transition-colors duration-300 ${kind === k ? "text-cream" : "text-ink-muted hover:text-espresso"}`}
          >
            {kind === k && (
              <motion.span
                layoutId="guides-tab"
                transition={{ duration: 0.4, ease: EASE }}
                className="absolute inset-0 rounded-full bg-espresso"
              />
            )}
            <span className="relative">{label}</span>
          </button>
        ))}
      </div>
      {shown.length ? (
        <ul className="mt-10 grid gap-x-8 gap-y-4 md:grid-cols-2">
          {shown.map((a) => (
            <motion.li
              key={a.slug}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <ArticleCard article={a} />
            </motion.li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 rounded-3xl bg-white p-10 text-center text-ink-muted ring-1 ring-espresso/8">
          Nothing here yet. Check back soon.
        </p>
      )}
    </div>
  );
}
