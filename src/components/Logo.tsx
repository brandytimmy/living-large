/** Wordmark with the cantilevered roofline from the opening house. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 34 28" width="34" height="28" fill="none" aria-hidden className="text-gold">
        <path d="M1 27h32M4 27V15h11M11 14.5V5h20v9.5H11ZM29 15v12M20 27V15M8 1v11" stroke="currentColor" strokeWidth="1.6" />
      </svg>
      <span className="whitespace-nowrap font-serif text-[1.3rem] uppercase leading-none tracking-[0.09em]">Living Large</span>
    </span>
  );
}
