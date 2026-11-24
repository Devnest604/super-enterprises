import Reveal from "@/components/motion/Reveal";

export default function SectionHeading({ eyebrow, title, intro, align = "left", tone = "dark", className = "" }) {
  const center = align === "center";
  return (
    <Reveal className={`${center ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className={`mt-4 text-4xl sm:text-5xl lg:text-[3.6rem] ${tone === "light" ? "text-cream" : ""}`}>{title}</h2>
      {intro && (
        <p className={`mt-5 text-lg ${center ? "mx-auto" : ""} max-w-2xl ${tone === "light" ? "text-sand/80" : "text-ink-muted"}`}>
          {intro}
        </p>
      )}
    </Reveal>
  );
}
