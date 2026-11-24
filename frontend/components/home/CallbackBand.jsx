import { Phone } from "lucide-react";
import Image from "next/image";

import CallbackButton from "@/components/callback/CallbackButton";
import Reveal from "@/components/motion/Reveal";
import Button from "@/components/ui/Button";
import { IMG } from "@/lib/images";
import { SITE, whatsappLink } from "@/lib/site";

export default function CallbackBand({ title = "Tell us where your heart is set", image = IMG.keralaBackwaters }) {
  return (
    <section className="container-luxe py-20">
      <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-terracotta px-8 py-16 text-cream sm:px-16 sm:py-20">
        <Image src={image} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-25 mix-blend-multiply" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-terracotta via-terracotta/90 to-terracotta/40" />
        <Reveal className="max-w-2xl">
          <p className="eyebrow !text-sand">Plan with us</p>
          <h2 className="mt-4 text-4xl sm:text-5xl">{title}</h2>
          <p className="mt-5 text-lg text-cream/85">
            Share a few details and one of our travel experts will call you — no account, no obligation.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <CallbackButton size="lg" className="!bg-cream !text-espresso hover:!bg-white">
              Request a callback
            </CallbackButton>
            <Button href={whatsappLink()} variant="light" size="lg" target="_blank" rel="noopener noreferrer">
              WhatsApp us
            </Button>
            <a href={`tel:${SITE.primaryPhone}`} className="flex items-center gap-2 px-2 font-semibold text-cream/90 hover:text-cream">
              <Phone size={18} /> {SITE.mobiles[0]}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
