import LegalPage from "@/components/ui/LegalPage";
import { SITE } from "@/lib/site";

export const metadata = { title: "Privacy Policy" };

// Draft wording — have it reviewed before launch.
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="November 2026"
      sections={[
        {
          heading: "What we collect",
          body: [
            "When you request a callback, send an enquiry, contact us or create an account, we collect the details you give us — such as your name, phone number, email address and travel preferences.",
            "For bookings we may also need passport, visa or identity information. We ask for these directly and only when a booking requires them.",
          ],
        },
        {
          heading: "How we use it",
          body: [
            "We use your details only to respond to you, arrange your travel and send you booking-related updates. We share them with airlines, hotels, transport providers and government offices only as needed to deliver the service you asked for.",
            "We do not sell your personal information.",
          ],
        },
        {
          heading: "Your choices",
          body: [`You can ask us to update or delete your information at any time by writing to ${SITE.email} or visiting our Udupi office.`],
        },
      ]}
    />
  );
}
