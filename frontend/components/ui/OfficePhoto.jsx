import Image from "next/image";

import { SITE } from "@/lib/site";

/** The agency's own photo of its Udupi front desk, filling its (relative) parent. */
export default function OfficePhoto({ sizes = "(min-width: 1024px) 45vw, 90vw", position = "center", eager = false }) {
  return (
    <Image
      src={SITE.officePhoto}
      loading={eager ? "eager" : undefined}
      alt={`The front desk of the ${SITE.name} office at ${SITE.address[0]}, Udupi`}
      fill
      sizes={sizes}
      className="object-cover"
      style={{ objectPosition: position }}
    />
  );
}
