import LegalPage from "@/components/ui/LegalPage";

export const metadata = { title: "Terms & Conditions" };

// Draft wording — have it reviewed before launch.
export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      updated="November 2026"
      sections={[
        {
          heading: "Booking requests",
          body: [
            "A booking request sent through this website is not a confirmed booking. Our team will confirm availability, final price and payment terms with you before anything is reserved.",
          ],
        },
        {
          heading: "Prices",
          body: [
            "Prices shown are per adult and indicative. They can change with airline fares, hotel rates, exchange rates and taxes until your booking is confirmed in writing.",
          ],
        },
        {
          heading: "Cancellations",
          body: [
            "Cancellation charges depend on the policies of the airlines, hotels and other providers involved, and are explained to you at the time of booking.",
          ],
        },
        {
          heading: "Travel documents",
          body: [
            "Travellers are responsible for holding valid passports, visas and other documents required for their journey. We are glad to help you obtain them.",
          ],
        },
      ]}
    />
  );
}
