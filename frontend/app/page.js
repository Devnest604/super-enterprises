import CallbackBand from "@/components/home/CallbackBand";
import DestinationStrip from "@/components/home/DestinationStrip";
import GoogleReviews from "@/components/home/GoogleReviews";
import Hero from "@/components/home/Hero";
import IndiaPackages from "@/components/home/IndiaPackages";
import InternationalPackages from "@/components/home/InternationalPackages";
import ServicesTeaser from "@/components/home/ServicesTeaser";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import TrustStrip from "@/components/home/TrustStrip";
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
      <WhyUs />
      <ServicesTeaser />
      <TestimonialsSection />
      <GoogleReviews />
      <CallbackBand />
    </>
  );
}
