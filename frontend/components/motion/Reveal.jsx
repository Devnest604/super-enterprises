export const EASE = [0.22, 1, 0.36, 1];

/**
 * Sections used to fade in as they scrolled into view. The site is calmer now,
 * so these render their content as it is; the API stays so callers need no change.
 */
export default function Reveal({ children, className, as: Tag = "div" }) {
  return <Tag className={className}>{children}</Tag>;
}

export function Stagger({ children, className }) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({ children, className }) {
  return <div className={className}>{children}</div>;
}
