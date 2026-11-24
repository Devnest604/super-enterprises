"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import UserMenu from "@/components/auth/UserMenu";
import { useCallbackRequest } from "@/components/callback/CallbackProvider";
import Button from "@/components/ui/Button";
import { NAV, SITE } from "@/lib/site";

const LIGHT_TOP = [/^\/packages\/(?!umrah-hajj$|india$)[^/]+$/, /^\/(login|signup|account|admin|verify-email|forgot-password|reset-password)(\/|$)/];

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openCallback } = useCallbackRequest();

  // Most pages open with a dark hero/PageHeader behind a transparent header.
  // LIGHT_TOP routes start on cream, so the header is solid there from the start.
  const overHero = !scrolled && !LIGHT_TOP.some((re) => re.test(pathname));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-40 transition-all duration-700 ease-luxe",
        overHero
          ? "bg-transparent text-cream"
          : "bg-cream/85 text-espresso shadow-[0_1px_0_rgba(43,33,27,0.08)] backdrop-blur-md",
      ].join(" ")}
    >
      <div className="container-luxe flex h-20 items-center justify-between gap-6">
        <Link href="/" className="group flex flex-col leading-none" aria-label={`${SITE.name} home`}>
          <span className="whitespace-nowrap font-serif text-2xl tracking-wide sm:text-[1.7rem]">Super Enterprises</span>
          <span className={`mt-1 whitespace-nowrap text-[0.62rem] font-semibold uppercase tracking-[0.32em] ${overHero ? "text-sand" : "text-brass"}`}>
            Tours & Travels · Since 1991
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <NavItem key={item.href + item.label} item={item} pathname={pathname} />
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a href={`tel:${SITE.primaryPhone}`} className="hidden items-center gap-2 whitespace-nowrap text-sm font-semibold xl:flex">
            <Phone size={15} /> {SITE.mobiles[0]}
          </a>
          <UserMenu overHero={overHero} />
          <Button size="sm" type="button" onClick={() => openCallback()}>
            Enquire
          </Button>
        </div>

        <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
          <Dialog.Trigger className="rounded-full p-2 lg:hidden" aria-label="Open menu">
            <Menu size={26} />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-espresso/50 backdrop-blur-sm" />
            <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-cream p-6 text-espresso shadow-2xl">
              <div className="flex items-center justify-between">
                <Dialog.Title className="font-serif text-2xl">Menu</Dialog.Title>
                <Dialog.Close className="rounded-full p-2 hover:bg-sand" aria-label="Close menu">
                  <X size={22} />
                </Dialog.Close>
              </div>
              <Dialog.Description className="sr-only">Site navigation</Dialog.Description>
              <nav aria-label="Mobile" className="mt-6 flex flex-col">
                {NAV.map((item) => (
                  <div key={item.label} className="border-b border-espresso/10 py-3">
                    <Link href={item.href} onClick={() => setMobileOpen(false)} className="font-serif text-2xl">
                      {item.label}
                    </Link>
                    {item.children && (
                      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 pl-1">
                        {item.children.map((c) => (
                          <Link
                            key={c.href + c.label}
                            href={c.href}
                            onClick={() => setMobileOpen(false)}
                            className="text-sm text-ink-muted hover:text-terracotta"
                          >
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </nav>
              <div className="mt-auto space-y-3 pt-8">
                <Button className="w-full" type="button" onClick={() => { setMobileOpen(false); openCallback(); }}>
                  Request a callback
                </Button>
                <UserMenu mobile onNavigate={() => setMobileOpen(false)} />
                <a href={`tel:${SITE.primaryPhone}`} className="flex items-center justify-center gap-2 pt-2 text-sm font-semibold">
                  <Phone size={15} /> {SITE.mobiles[0]}
                </a>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}

function NavItem({ item, pathname }) {
  const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
  const base = "relative px-4 py-2 text-[0.92rem] font-medium transition-colors duration-300";
  const underline = (
    <span
      className={`absolute inset-x-4 -bottom-0.5 h-px origin-left bg-current transition-transform duration-500 ease-luxe ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
    />
  );

  if (!item.children) {
    return (
      <Link href={item.href} className={`group ${base}`}>
        {item.label}
        {underline}
      </Link>
    );
  }

  return (
    <div className="group relative">
      <Link href={item.href} className={`${base} inline-flex items-center gap-1`} aria-haspopup="true">
        {item.label}
        <ChevronDown size={14} className="transition-transform duration-300 group-hover:rotate-180" />
        {underline}
      </Link>
      <div className="invisible absolute left-1/2 top-full w-64 -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-300 ease-luxe group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
        <div className="rounded-2xl border border-espresso/10 bg-cream p-2 text-espresso shadow-xl">
          {item.children.map((c) => (
            <Link
              key={c.href + c.label}
              href={c.href}
              className="block rounded-xl px-4 py-2.5 text-sm transition hover:bg-sand/70 hover:text-terracotta"
            >
              {c.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
