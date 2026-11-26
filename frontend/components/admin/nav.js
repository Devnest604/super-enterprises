import {
  AlarmClock,
  BarChart3,
  CalendarCheck,
  Coins,
  Inbox,
  LayoutDashboard,
  Megaphone,
  Newspaper,
  Package,
  PhoneCall,
  Star,
  StickyNote,
  UserCog,
  Users,
} from "lucide-react";

/**
 * The dashboard's left column. Employees (role "staff") see the Work group;
 * admins see everything. The API enforces the same split (routers/desk.py vs
 * routers/admin.py).
 */
export const NAV_GROUPS = [
  {
    label: "Work",
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/follow-ups", label: "Follow-ups due", icon: AlarmClock },
      { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
      { href: "/admin/callbacks", label: "Callbacks", icon: PhoneCall },
      { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
      { href: "/admin/customers", label: "Customers", icon: Users },
      { href: "/admin/notes", label: "Notepad", staffLabel: "Notice board", icon: StickyNote },
    ],
  },
  {
    label: "Business",
    adminOnly: true,
    items: [
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/admin/team", label: "Team", icon: UserCog },
    ],
  },
  {
    label: "Website",
    adminOnly: true,
    items: [
      { href: "/admin/packages", label: "Packages", icon: Package },
      { href: "/admin/articles", label: "Guides & news", icon: Newspaper },
      { href: "/admin/offer", label: "Offer banner", icon: Megaphone },
      { href: "/admin/currency", label: "Forex rates", icon: Coins },
      { href: "/admin/reviews", label: "Reviews", icon: Star },
    ],
  },
];

const ALL = NAV_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, adminOnly: g.adminOnly })));

export const isActive = (pathname, href) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

/** The nav item for a path (the longest matching prefix), for the page title and access check. */
export function navItemFor(pathname) {
  return ALL.filter((i) => isActive(pathname, i.href)).sort((a, b) => b.href.length - a.href.length)[0];
}
