import type { ReactNode } from "react";
export function SectionHeading({
  eyebrow,
  children,
  description,
  variant = "light",
}: {
  eyebrow?: string;
  children: ReactNode;
  description?: string;
  variant?: "light" | "dark";
}) {
  return (
    <div className={`section-heading section-heading--${variant}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{children}</h2>
      {description && <p className="section-heading__description">{description}</p>}
    </div>
  );
}
