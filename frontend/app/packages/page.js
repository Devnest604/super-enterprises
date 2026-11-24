import PackagesListing from "@/components/package/PackagesListing";
import { IMG } from "@/lib/images";

export const metadata = {
  title: "Holiday & Pilgrimage Packages",
  description: "Holiday packages across India and abroad, and Umrah & Hajj from Super Enterprises, Udupi.",
};

export default function PackagesPage({ searchParams }) {
  return (
    <PackagesListing
      searchParams={searchParams}
      header={{
        eyebrow: "All journeys",
        title: "Find the journey that calls you",
        intro: "Pilgrimages to the holy cities and handpicked holidays across India — every one arranged personally from Udupi.",
        image: IMG.peaks,
        crumbs: [{ label: "Packages" }],
      }}
    />
  );
}
