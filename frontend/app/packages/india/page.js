import PackagesListing from "@/components/package/PackagesListing";
import { IMG } from "@/lib/images";

export const metadata = {
  title: "India Holiday Packages",
  description: "Kerala, Kashmir, Rajasthan, Goa and Coorg holiday packages from Super Enterprises, Udupi.",
};

export default function IndiaPage({ searchParams }) {
  return (
    <PackagesListing
      searchParams={searchParams}
      category="india"
      header={{
        eyebrow: "Holidays in India",
        title: "Unhurried journeys across India",
        intro: "Backwaters, Himalayan valleys, desert palaces and quiet beaches — with good hotels and private drivers.",
        image: IMG.keralaHouseboat,
        crumbs: [{ label: "Packages", href: "/packages" }, { label: "India" }],
      }}
    />
  );
}
