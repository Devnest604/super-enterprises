import PackagesListing from "@/components/package/PackagesListing";
import { IMG } from "@/lib/images";

export const metadata = {
  title: "Umrah & Hajj Packages",
  description: "Umrah and Hajj packages from Udupi with hotels near the Haram, visas, flights and a group coordinator.",
};

export default function UmrahHajjPage({ searchParams }) {
  return (
    <PackagesListing
      searchParams={searchParams}
      category="umrah-hajj"
      header={{
        eyebrow: "Umrah & Hajj",
        title: "Pilgrimage, arranged with devotion",
        intro: "Hotels close to the Haram, visas and flights handled, and a coordinator from Udupi travelling with your group.",
        image: IMG.makkah,
        crumbs: [{ label: "Packages", href: "/packages" }, { label: "Umrah & Hajj" }],
      }}
    />
  );
}
