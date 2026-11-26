import { BookUser, BusFront, CarTaxiFront, Coins, Plane, Stamp, TrainFront } from "lucide-react";
import Link from "next/link";

// Quick links under the home search to the most-asked-for services.
const ITEMS = [
  { icon: Plane, label: "Flights", href: "/services/air-tickets" },
  { icon: TrainFront, label: "Trains", href: "/services/train-tickets" },
  { icon: BusFront, label: "Buses", href: "/services/bus-tickets" },
  { icon: CarTaxiFront, label: "Taxis", href: "/services/tourist-car-rental" },
  { icon: Stamp, label: "Visa", href: "/services/visa-assistance" },
  { icon: BookUser, label: "Passport", href: "/services/passports" },
  { icon: Coins, label: "Forex", href: "/currency-exchange" },
];

/** A white bar of service shortcuts under the home search; it scrolls sideways on small phones. */
export default function AssistRow() {
  return (
    <nav aria-label="Travel assistance" className="mt-5 w-fit max-w-full">
      <ul className="flex items-center overflow-x-auto rounded-2xl bg-white/95 px-1.5 py-1.5 text-espresso shadow-[0_18px_40px_-24px_rgba(0,0,0,0.65)] ring-1 ring-white/60 backdrop-blur [scrollbar-width:none]">
        {ITEMS.map(({ icon: I, label, href }, n) => (
          <li
            key={href}
            className={`flex shrink-0 items-center ${n ? "before:h-5 before:w-px before:bg-espresso/15 before:content-['']" : ""}`}
          >
            <Link
              href={href}
              className="group mx-0.5 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-200 hover:bg-sand/60 hover:text-terracotta focus-visible:outline-2 focus-visible:outline-terracotta sm:px-4"
            >
              <I
                size={16}
                strokeWidth={1.75}
                aria-hidden="true"
                className="text-ink-muted transition-colors duration-200 group-hover:text-terracotta"
              />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
