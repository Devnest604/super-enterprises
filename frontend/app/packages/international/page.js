import PackagesListing from "@/components/package/PackagesListing";
import { IMG } from "@/lib/images";

export const metadata = {
  title: "International Holiday Packages",
  description: "Dubai, Singapore and Malaysia, Bali, Thailand and Turkey holiday packages from Super Enterprises, Udupi, with flights and visas arranged.",
};

export default function InternationalPage({ searchParams }) {
  return (
    <PackagesListing
      searchParams={searchParams}
      category="international"
      header={{
        eyebrow: "International holidays",
        title: "The world, arranged from Udupi",
        intro: "Flights, visas, hotels and sightseeing handled by one team, from Dubai's desert to Bali's rice terraces.",
        image: IMG.dubai,
        crumbs: [{ label: "Packages", href: "/packages" }, { label: "International" }],
      }}
    />
  );
}
