"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, ChevronDown, Menu, Phone, X } from "lucide-react";
import { motion, useScroll, useSpring } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import UserMenu from "@/components/auth/UserMenu";
import { useCallbackRequest } from "@/components/callback/CallbackProvider";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import SocialLinks from "@/components/ui/SocialLinks";
import { IMG } from "@/lib/images";
import { NAV, SITE } from "@/lib/site";

const LIGHT_TOP = [/^\/packages\/(?!umrah-hajj$|india$|international$)[^/]+$/, /^\/(login|signup|account|admin|verify-email|forgot-password|reset-password)(\/|$)/];

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openCallback } = useCallbackRequest();

  // Most pages open with a dark hero/PageHeader behind a transparent header.
  // LIGHT_TOP routes start on cream, so the header is solid there from the start.
  const overHero = !scrolled && !LIGHT_TOP.some((re) => re.test(pathname));

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      // While the offer strip is on screen the header sits below it (see `top` below).
      document.documentElement.style.setProperty("--scroll-y", `${window.scrollY}px`);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      // Below the offer strip (--offer-h, set by OfferStrip) until it scrolls away.
      style={{ top: "max(0px, calc(var(--offer-h, 0px) - var(--scroll-y, 0px)))" }}
      className={[
        "fixed inset-x-0 z-40 transition-[background-color,color,box-shadow,backdrop-filter] duration-700 ease-luxe",
        overHero
          ? "bg-transparent text-cream"
          : "bg-cream/85 text-espresso shadow-[0_1px_0_rgba(43,33,27,0.08)] backdrop-blur-md",
      ].join(" ")}
    >
      <div className="container-luxe flex h-20 items-center justify-between gap-6">
        <Link href="/" className="group -ml-1 flex items-center" aria-label={`${SITE.name} home`}>
          <Logo subtitleClassName={overHero ? "text-sand" : "text-brass-deep"} />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <NavItem key={item.href + item.label} item={item} pathname={pathname} />
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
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
            <Dialog.Overlay className="drawer-overlay fixed inset-0 z-50 bg-espresso/50 backdrop-blur-sm" />
            <Dialog.Content className="drawer fixed inset-y-0 right-0 z-50 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-cream p-6 text-espresso shadow-2xl">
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
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className="font-serif text-2xl transition-colors hover:text-terracotta aria-[current=page]:text-terracotta"
                    >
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
                <SocialLinks tone="light" className="justify-center pt-2" />
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
      {!overHero && <ScrollProgress />}
    </header>
  );
}

/** Thin brass line along the header's lower edge showing how far down the page you are. */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gradient-to-r from-brass to-terracotta"
    />
  );
}

function NavItem({ item, pathname }) {
  const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
  const base = "relative whitespace-nowrap px-3 py-2 text-[0.92rem] xl:px-4 font-medium transition-colors duration-300";
  const underline = (
    <span
      className={`absolute inset-x-3 xl:inset-x-4 -bottom-0.5 h-px origin-left bg-current transition-transform duration-500 ease-luxe ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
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

  const services = item.children.some((c) => c.icon);
  return (
    <div className="group relative">
      <Link href={item.href} className={`${base} inline-flex items-center gap-1`} aria-haspopup="true">
        {item.label}
        <ChevronDown size={14} className="transition-transform duration-500 ease-luxe group-hover:rotate-180 group-focus-within:rotate-180" />
        {underline}
      </Link>
      {/* The panel unfolds from the top; its items then rise in one after another (.nav-item in globals.css). */}
      <div
        className={`nav-panel invisible absolute transition-[visibility] duration-300 left-1/2 top-full -translate-x-1/2 pt-4 group-hover:visible group-focus-within:visible ${services ? "w-[34rem]" : "w-[26rem]"}`}
      >
        <div className="nav-panel-inner origin-top rounded-3xl border border-espresso/10 bg-cream p-3 text-espresso shadow-[0_2px_6px_rgba(43,33,27,0.08),0_30px_60px_-25px_rgba(43,33,27,0.45)]">
          <span aria-hidden="true" className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-l border-t border-espresso/10 bg-cream" />
          <div className={services ? "grid grid-cols-2 gap-1" : "flex flex-col gap-1"}>
            {item.children.map((c, n) =>
              services ? <ServiceLink key={c.href + c.label} item={c} n={n} /> : <PackageLink key={c.href + c.label} item={c} n={n} />,
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PackageLink({ item, n }) {
  return (
    <Link href={item.href} style={{ "--i": n }} className="nav-item group/item flex items-center gap-4 rounded-2xl p-2.5 pr-4 transition-colors duration-300 hover:bg-white">
      <span className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl">
        <Image src={IMG[item.image]} alt="" fill sizes="64px" className="object-cover transition-transform duration-700 ease-luxe group-hover/item:scale-110" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-xl leading-tight transition-colors group-hover/item:text-terracotta">{item.label}</span>
        <span className="block truncate text-[0.82rem] text-ink-muted">{item.blurb}</span>
      </span>
      <ArrowRight size={16} className="shrink-0 -translate-x-2 text-terracotta opacity-0 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-500 ease-luxe group-hover/item:translate-x-0 group-hover/item:opacity-100" />
    </Link>
  );
}

function ServiceLink({ item, n }) {
  return (
    <Link href={item.href} style={{ "--i": n }} className="nav-item group/item flex items-center gap-3 rounded-2xl p-2 transition-colors duration-300 hover:bg-white">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-olive/10 text-olive transition-colors duration-300 group-hover/item:bg-terracotta group-hover/item:text-cream">
        <Icon name={item.icon} size={17} strokeWidth={1.7} />
      </span>
      <span className="text-[0.9rem] font-medium transition-colors group-hover/item:text-terracotta">{item.label}</span>
    </Link>
  );
}
