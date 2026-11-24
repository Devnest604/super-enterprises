import { ImageResponse } from "next/og";

import { EMBLEM_DATA_URI } from "@/lib/brand";

// Home-screen icon for iPhones and iPads; the browser tab uses app/icon.svg.
// It shows the logo emblem on cream.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#f6f0e6" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img */}
        <img src={EMBLEM_DATA_URI} width={140} height={140} alt="" />
      </div>
    ),
    size,
  );
}
