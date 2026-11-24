// The logo emblem as an SVG data URI, for generated images (apple icon, share
// image) that cannot render React SVG components with clip paths reliably.
// Keep it in step with components/ui/Logo.jsx and app/icon.svg.
const EMBLEM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 -24 488 548"><defs><clipPath id="h"><polygon points="285,-4 505,118 505,378 285,500 63,378 63,118"/></clipPath></defs><polygon points="285,-4 505,118 505,378 285,500 63,378 63,118" fill="#00a85a" stroke="#00a85a" stroke-width="10" stroke-linejoin="round"/><g clip-path="url(#h)" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><path d="M505 240 L285 122 L202 168 M325 143.5 L242 189.5 M365 165 L282 211"/><path d="M63 255 L282 373 L365 327 M242 351.5 L325 305.5 M202 330 L285 284"/></g></svg>`;

export const EMBLEM_DATA_URI = `data:image/svg+xml;base64,${Buffer.from(EMBLEM).toString("base64")}`;
