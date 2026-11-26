import { getOfferBanner } from "@/lib/data";

import OfferStrip from "./OfferStrip";

/** Server wrapper: loads today's offer (cached, tag "offer") for the strip above the header. */
export default async function Offer() {
  return <OfferStrip offer={await getOfferBanner()} />;
}
