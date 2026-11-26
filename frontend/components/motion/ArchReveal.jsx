/**
 * An arch-framed photo. Pass the frame classes (e.g. "arch relative aspect-[4/5]")
 * as className; the photo fills it. (It no longer animates in on scroll.)
 */
export default function ArchReveal({ children, className = "" }) {
  return (
    <div className={className}>
      <div className="absolute inset-0">{children}</div>
    </div>
  );
}
