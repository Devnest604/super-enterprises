import { BadgeCheck, BookUser, Bus, Car, Compass, FileCheck2, Globe2, LayoutGrid, Moon, Plane, Stamp, TrainFront } from "lucide-react";

// Service icons are stored by name in the database (Service.icon).
const ICONS = { BadgeCheck, BookUser, Bus, Car, FileCheck2, Globe2, LayoutGrid, Moon, Plane, Stamp, TrainFront };

export default function Icon({ name, ...props }) {
  const C = ICONS[name] ?? Compass;
  return <C {...props} />;
}
