import "./brand.css";

type BrandLogoProps = {
  className?: string;
};

/** CONWEB's architectural opening mark with a restrained gold threshold. */
export function BrandLogo({ className = "" }: BrandLogoProps) {
  return (
    <span className={`brand-logo ${className}`.trim()}>
      <svg className="brand-logo__mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <path d="M7 34V17.5C7 11.7 11.7 7 17.5 7H33" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M13 34V18.5c0-2.5 2-4.5 4.5-4.5H33" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".62" />
        <path d="M7 34h26" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M25.5 7H33v7.5" fill="none" stroke="var(--brand-accent, #c8a968)" strokeWidth="2.2" />
        <path d="M21 34V22l8 12" fill="none" stroke="currentColor" strokeWidth="1.35" opacity=".78" />
      </svg>
      <span className="brand-logo__word">CONWEB</span>
      <span className="brand-logo__dot" aria-hidden="true">.</span>
    </span>
  );
}
