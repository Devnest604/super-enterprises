import CallbackBand from "@/components/home/CallbackBand";
import DestinationStrip from "@/components/home/DestinationStrip";
import Hero from "@/components/home/Hero";
import IndiaPackages from "@/components/home/IndiaPackages";
import ServicesTeaser from "@/components/home/ServicesTeaser";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import TrustStrip from "@/components/home/TrustStrip";
import UmrahSpotlight from "@/components/home/UmrahSpotlight";
import WhyUs from "@/components/home/WhyUs";
import JsonLd from "@/components/seo/JsonLd";
import { agencyJsonLd } from "@/lib/seo";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <JsonLd data={agencyJsonLd()} />
      <Hero />
      <TrustStrip />
      <UmrahSpotlight />
      <IndiaPackages />
      <DestinationStrip />
      <WhyUs />
      <ServicesTeaser />
      <TestimonialsSection />
      <CallbackBand />
    </>
  );
}
