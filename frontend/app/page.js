import CallbackBand from "@/components/home/CallbackBand";
import DestinationStrip from "@/components/home/DestinationStrip";
import GuidesNews from "@/components/home/GuidesNews";
import GoogleReviews from "@/components/home/GoogleReviews";
import Hero from "@/components/home/Hero";
import IndiaPackages from "@/components/home/IndiaPackages";
import InternationalPackages from "@/components/home/InternationalPackages";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import TrustStrip from "@/components/home/TrustStrip";
import TripBand from "@/components/trip/TripBand";
import UmrahSpotlight from "@/components/home/UmrahSpotlight";
import WhyUs from "@/components/home/WhyUs";
import JsonLd from "@/components/seo/JsonLd";
import { getDestinations } from "@/lib/data";
import { agencyJsonLd } from "@/lib/seo";

export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const destinations = await getDestinations();
  return (
    <>
      <JsonLd data={agencyJsonLd()} />
      <Hero destinations={destinations} />
      <TrustStrip />
      <IndiaPackages />
      <DestinationStrip />
      <InternationalPackages />
      <UmrahSpotlight />
      <TripBand title="Have a trip in mind? Let's build it" className="pt-20 sm:pt-28" />
      <WhyUs />
      <GuidesNews />
      <TestimonialsSection />
      <GoogleReviews />
      <CallbackBand />
    </>
  );
}
