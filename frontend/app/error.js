"use client";

import { RotateCcw } from "lucide-react";
import { useEffect } from "react";

import Button from "@/components/ui/Button";
import { SITE } from "@/lib/site";

/** Shown when a page fails to render, instead of a blank screen. */
export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-luxe flex min-h-[70vh] flex-col items-start justify-center pb-20 pt-36">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-4 max-w-2xl text-5xl sm:text-6xl">This page didn&apos;t load properly</h1>
      <p className="mt-6 max-w-xl text-lg text-ink-muted">
        Please try again. If it keeps happening, call us on {SITE.mobiles[0]} and we will help you directly.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Button type="button" onClick={() => reset()}>
          <RotateCcw size={16} /> Try again
        </Button>
        <Button href="/" variant="outline">
          Back to home
        </Button>
      </div>
    </section>
  );
}
