import Link from "next/link";

const VARIANTS = {
  primary:
    "bg-terracotta text-cream hover:bg-terracotta-deep shadow-[0_10px_30px_-12px_rgba(181,86,47,0.7)]",
  outline: "border border-espresso/25 text-espresso hover:border-terracotta hover:text-terracotta",
  light: "border border-cream/40 text-cream hover:bg-cream hover:text-espresso",
  ghost: "text-espresso hover:text-terracotta",
};

const SIZES = {
  sm: "h-10 px-5 text-sm",
  md: "h-12 px-7 text-[0.95rem]",
  lg: "h-14 px-9 text-base",
};

export function buttonClass({ variant = "primary", size = "md", className = "" } = {}) {
  return [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold tracking-wide",
    "transition-all duration-500 ease-luxe disabled:opacity-60 disabled:pointer-events-none",
    VARIANTS[variant],
    SIZES[size],
    className,
  ].join(" ");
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
