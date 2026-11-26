import { MessageCircle, Phone } from "lucide-react";
import { Suspense } from "react";

import TripRequestForm from "@/components/trip/TripRequestForm";
import Button from "@/components/ui/Button";
import PageHeader from "@/components/ui/PageHeader";
import { IMG } from "@/lib/images";
import { SITE, whatsappLink } from "@/lib/site";

export const metadata = {
  title: "Plan My Trip",
  description:
    "Ask Super Enterprises, Udupi, to plan a custom holiday, a group tour or a business trip. Tell us where and when, and we reply with a first plan within one working day.",
};

// What happens after the form is sent, in order.
const NEXT = [
  ["We read your request", "A travel planner from our Udupi desk looks at every detail you sent."],
  ["We call with ideas", "Within one working day we call or message you to talk through routes, hotels and budget."],
  ["You get a written plan", "A day-by-day itinerary with a clear price. Change anything until it feels right."],
];

export default function PlanMyTripPage() {
  return (
    <>
      <PageHeader
        eyebrow="Plan my trip"
        title="Build a journey around you"
        intro="A family holiday, a group of forty or a business trip abroad: tell us what you have in mind and we will plan it with you."
        image={IMG.travelPlanning}
        crumbs={[{ label: "Plan my trip" }]}
      />

      <section className="container-luxe relative z-10 -mt-10 pb-24 sm:-mt-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:gap-10">
          <div className="rounded-[2rem] bg-cream p-6 shadow-[0_40px_80px_-40px_rgba(43,33,27,0.5)] ring-1 ring-espresso/8 sm:p-10">
            <Suspense fallback={<div className="h-[60rem] animate-pulse rounded-3xl bg-sand/50" />}>
              <TripRequestForm />
            </Suspense>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="grain relative overflow-hidden rounded-[2rem] bg-espresso p-7 text-cream">
              <h2 className="text-3xl">What happens next</h2>
              <ol className="mt-6 space-y-6">
                {NEXT.map(([title, text], n) => (
                  <li key={title} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-terracotta text-sm font-semibold">
                      {n + 1}
                    </span>
                    <div>
                      <p className="font-semibold">{title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-sand/90">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-[2rem] bg-white p-7 ring-1 ring-espresso/8">
              <p className="font-serif text-2xl">Rather talk it through?</p>
              <p className="mt-2 text-sm text-ink-muted">Our desk has planned trips from Udupi since {SITE.founded}.</p>
              <div className="mt-5 flex flex-col gap-3">
                <Button href={`tel:${SITE.primaryPhone}`} variant="outline">
                  <Phone size={16} /> Call +91 {SITE.mobiles[0]}
                </Button>
                <Button
                  href={whatsappLink("Hello Super Enterprises, I would like help planning a trip.")}
                  variant="ghost"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={16} /> WhatsApp us
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
