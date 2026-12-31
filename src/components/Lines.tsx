/** Heading whose lines rise into place on scroll (animated by SmoothMotion). */
export function Lines({ as: Tag = "h2", text, className = "" }: { as?: "h1" | "h2" | "h3"; text: string[]; className?: string }) {
  return (
    <Tag data-lines className={className}>
      {text.map((t, i) => <span key={t} data-line><span>{t}{i < text.length - 1 ? " " : ""}</span></span>)}
    </Tag>
  );
}
