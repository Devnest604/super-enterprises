import Link from "next/link";

// Look and motion live in globals.css (.btn, .btn-primary…); sizes are utilities.
const VARIANTS = {
  primary: "btn-primary",
  outline: "btn-outline",
  light: "btn-light",
  cream: "btn-cream",
  ghost: "btn-ghost",
};

const SIZES = {
  sm: "h-10 px-5 text-sm",
  md: "h-12 px-7 text-[0.95rem]",
  lg: "h-14 px-9 text-base",
};

export function buttonClass({ variant = "primary", size = "md", className = "" } = {}) {
  return ["btn", VARIANTS[variant], SIZES[size], className].filter(Boolean).join(" ");
}

export default function Button({ href, variant, size, className, children, ...props }) {
  const cls = buttonClass({ variant, size, className });
  if (href) {
    const external = /^(https?:|tel:|mailto:)/.test(href);
    return external ? (
      <a href={href} className={cls} {...props}>
        {children}
      </a>
    ) : (
      <Link href={href} className={cls} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button className={cls} {...props}>
      {children}
    </button>
  );
}
