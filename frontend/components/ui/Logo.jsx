// The Super Enterprises logo, traced as a vector from the agency's original
// artwork (logo-new.png on the old site). Keep its shape: a green hexagon with
// two stick hands, an arm and three fingers each, reaching in to meet. The
// "Super / Enterprises" wordmark takes the surrounding text colour, so it works
// on the transparent (dark) header and on cream. app/icon.svg and lib/brand.js
// hold the same drawing.
import { useId } from "react";

const BRAND_GREEN = "#00a85a";

// Coordinates are the original emblem's pixels, enlarged 12×.
const HEX = "285,-4 505,118 505,378 285,500 63,378 63,118";
const HAND_A = "M505 240 L285 122 L202 168 M325 143.5 L242 189.5 M365 165 L282 211";
const HAND_B = "M63 255 L282 373 L365 327 M242 351.5 L325 305.5 M202 330 L285 284";

/** The hexagon emblem on its own. The hands slide in and meet when it first appears (.logo-hand-*). */
function BrandMark({ className }) {
  const clip = `se-hex-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="40 -24 488 548" className={className} aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <polygon points={HEX} />
        </clipPath>
      </defs>
      <polygon points={HEX} fill={BRAND_GREEN} stroke={BRAND_GREEN} strokeWidth="10" strokeLinejoin="round" />
      <g clipPath={`url(#${clip})`} fill="none" stroke="#fff" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round">
        <path className="logo-hand-a" d={HAND_A} />
        <path className="logo-hand-b" d={HAND_B} />
      </g>
    </svg>
  );
}

/** Emblem + wordmark, used in the header and footer. */
export default function Logo({ className = "", markClassName = "h-11 w-11 sm:h-12 sm:w-12", subtitleClassName = "" }) {
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <BrandMark
        className={`shrink-0 drop-shadow-sm transition-transform duration-500 ease-luxe group-hover:rotate-[60deg] ${markClassName}`}
      />
      <span className="flex flex-col leading-none">
        <span className="whitespace-nowrap font-serif text-[1.65rem] font-semibold italic leading-none tracking-wide sm:text-[1.85rem]">
          Super
        </span>
        <span className={`mt-1 whitespace-nowrap text-[0.66rem] font-semibold uppercase tracking-[0.34em] ${subtitleClassName}`}>
          Enterprises
        </span>
      </span>
    </span>
  );
}
