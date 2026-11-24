"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

export default function Gallery({ images, title }) {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const go = useCallback((d) => setI((x) => (x + d + images.length) % images.length), [images.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

  if (!images?.length) return <div className="aspect-[16/7] rounded-[2rem] bg-gradient-to-br from-sand to-terracotta/40" />;

  const show = (n) => {
    setI(n);
    setOpen(true);
  };
  const side = images.slice(1, 3);

  return (
    <>
      <div className={`grid gap-3 ${side.length ? "md:grid-cols-[2fr_1fr]" : ""}`}>
        <button type="button" onClick={() => show(0)} className="group relative aspect-[16/10] overflow-hidden rounded-[2rem] md:aspect-auto md:h-[30rem]" aria-label={`Open photo 1 of ${images.length}`}>
          <Image src={images[0]} alt={title} fill priority sizes="(min-width: 768px) 66vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-luxe group-hover:scale-105" />
        </button>
        {side.length > 0 && (
          <div className={`hidden gap-3 md:grid ${side.length > 1 ? "grid-rows-2" : "grid-rows-1"}`}>
            {side.map((src, n) => (
              <button key={src} type="button" onClick={() => show(n + 1)} className="group relative overflow-hidden rounded-[1.5rem]" aria-label={`Open photo ${n + 2} of ${images.length}`}>
                <Image src={src} alt="" fill sizes="33vw" className="object-cover transition-transform duration-[1.4s] ease-luxe group-hover:scale-105" />
                {n === side.length - 1 && images.length > 1 && (
                  <span className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-cream/95 px-4 py-2 text-sm font-semibold">
                    <Images size={16} /> View all {images.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[70] bg-espresso/95" />
          <Dialog.Content className="fixed inset-0 z-[71] flex items-center justify-center p-4 outline-none sm:p-12">
            <Dialog.Title className="sr-only">{title} photos</Dialog.Title>
            <Dialog.Description className="sr-only">Use the arrow keys to move between photos.</Dialog.Description>
            <div className="relative h-full w-full">
              <Image src={images[i]} alt={`${title}, photo ${i + 1}`} fill sizes="100vw" className="object-contain" />
            </div>
            <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-sm tracking-[0.2em] text-sand">
              {i + 1} / {images.length}
            </p>
            {images.length > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-cream/10 p-3 text-cream hover:bg-cream/20">
                  <ChevronLeft size={26} />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-cream/10 p-3 text-cream hover:bg-cream/20">
                  <ChevronRight size={26} />
                </button>
              </>
            )}
            <Dialog.Close aria-label="Close" className="absolute right-4 top-4 rounded-full bg-cream/10 p-3 text-cream hover:bg-cream/20">
              <X size={22} />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
