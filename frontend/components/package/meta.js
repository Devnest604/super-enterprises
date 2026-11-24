import { BedDouble, Bus, Camera, FileCheck2, Plane, ShieldPlus, UserRound, UtensilsCrossed } from "lucide-react";

// What a package's price covers. Keys mirror `Service` in backend/app/models/package.py.
export const SERVICES = [
  { key: "flights", label: "Flights", icon: Plane },
  { key: "hotel", label: "Hotels", icon: BedDouble },
  { key: "visa", label: "Visa", icon: FileCheck2 },
  { key: "transfers", label: "Transfers", icon: Bus },
  { key: "sightseeing", label: "Sightseeing", icon: Camera },
  { key: "meals", label: "Meals", icon: UtensilsCrossed },
  { key: "guide", label: "Guide", icon: UserRound },
  { key: "insurance", label: "Insurance", icon: ShieldPlus },
];

export const MEALS = ["breakfast", "lunch", "dinner"];

// The short facts in "Before you travel", in display order. Keys mirror `TravelInfo`.
export const TRAVEL_FACTS = [
  { key: "best_time", label: "Best time to visit" },
  { key: "weather", label: "Weather" },
  { key: "visa", label: "Visa" },
  { key: "currency", label: "Money" },
  { key: "language", label: "Language" },
  { key: "time_zone", label: "Time difference" },
  { key: "power", label: "Plugs and power" },
  { key: "getting_around", label: "Getting around" },
];

export const TRAVEL_LISTS = [
  { key: "documents", label: "Documents to carry" },
  { key: "packing", label: "What to pack" },
  { key: "etiquette", label: "Local customs" },
  { key: "health_safety", label: "Health and safety" },
];

/** "Bangkok (2N) → Phuket (3N)" */
export const routeLabel = (stays = []) => stays.map((s) => `${s.city} (${s.nights}N)`).join(" → ");
