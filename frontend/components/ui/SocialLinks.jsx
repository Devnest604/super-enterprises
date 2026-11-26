import { SITE } from "@/lib/site";

// Brand marks drawn inline: lucide no longer ships company logos.
const PATHS = {
  Facebook:
    "M13.5 21v-7.2h2.4l.4-2.8h-2.8V9.2c0-.8.2-1.4 1.4-1.4h1.5V5.3c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.7V11H8.3v2.8h2.4V21h2.8Z",
  Instagram:
    "M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2Zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm4.8-8.9a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM12 4.6c2.4 0 2.7 0 3.6.1 2.4.1 3.6 1.3 3.7 3.7v7.2c-.1 2.4-1.2 3.6-3.7 3.7H8.4c-2.4-.1-3.6-1.3-3.7-3.7V8.4c.1-2.4 1.3-3.6 3.7-3.7.9-.1 1.2-.1 3.6-.1ZM12 3c-2.4 0-2.7 0-3.7.1C5 3.2 3.2 5 3.1 8.3 3 9.3 3 9.6 3 12s0 2.7.1 3.7c.1 3.3 1.9 5.1 5.2 5.2 1 .1 1.3.1 3.7.1s2.7 0 3.7-.1c3.3-.1 5.1-1.9 5.2-5.2.1-1 .1-1.3.1-3.7s0-2.7-.1-3.7c-.1-3.3-1.9-5.1-5.2-5.2C14.7 3 14.4 3 12 3Z",
  LinkedIn:
    "M6.9 8.9H3.6V20h3.3V8.9ZM5.2 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM20.4 13.6c0-3-.6-5-4-5-1.6 0-2.7.9-3.2 1.7v-1.4H10V20h3.3v-5.5c0-1.4.3-2.8 2-2.8 1.8 0 1.8 1.7 1.8 2.9V20h3.3v-6.4Z",
};

/**
 * Links to the agency's social profiles (SITE.social). A profile without a URL
 * yet shows as a dimmed placeholder icon that cannot be clicked.
 */
export default function SocialLinks({ tone = "dark", className = "" }) {
  const ring = tone === "dark" ? "ring-cream/25 text-sand hover:bg-cream hover:text-espresso" : "ring-espresso/15 text-espresso hover:bg-espresso hover:text-cream";
  return (
    <ul className={`flex items-center gap-3 ${className}`} aria-label="Social media">
      {SITE.social.map(({ name, url }) => {
        const icon = (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d={PATHS[name]} />
          </svg>
        );
        const base = "flex h-10 w-10 items-center justify-center rounded-full ring-1 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-500 ease-luxe";
        return (
          <li key={name}>
            {url ? (
              <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${SITE.name} on ${name}`} className={`${base} ${ring}`}>
                {icon}
              </a>
            ) : (
              <span role="img" aria-label={`${name} (coming soon)`} title={`${name}: coming soon`} className={`${base} ${ring} pointer-events-none opacity-50`}>
                {icon}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
