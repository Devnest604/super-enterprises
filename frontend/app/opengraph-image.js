import { ImageResponse } from "next/og";

import { EMBLEM_DATA_URI } from "@/lib/brand";
import { SITE } from "@/lib/site";

// The default share image (WhatsApp, Facebook, X…). Package pages use their
// cover photo instead. Colours are the design tokens from globals.css written
// out, because ImageResponse cannot read CSS variables.
export const alt = `${SITE.name}, tours and travels in Udupi since ${SITE.founded}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#2b211b",
          color: "#f6f0e6",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img */}
          <img src={EMBLEM_DATA_URI} width={84} height={84} alt="" />
          <div style={{ display: "flex", marginLeft: 24, fontSize: 26, letterSpacing: 1, color: "#b08d57" }}>{`Tours and travels in Udupi since ${SITE.founded}`}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 108, lineHeight: 1 }}>{SITE.name}</div>
          <div style={{ marginTop: 28, fontSize: 40, color: "#e8dcc8" }}>{"Holidays · Air tickets · Visas · Pilgrimages"}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 28, color: "#e8dcc8" }}>
          <div style={{ width: 64, height: 3, background: "#b5562f", marginRight: 20 }} />
          {`IATA accredited · ${SITE.mobiles[0]}`}
        </div>
      </div>
    ),
    size,
  );
}
