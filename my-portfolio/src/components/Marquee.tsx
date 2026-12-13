// Endless ticker. The list is doubled so the -50% translate loops seamlessly.
export default function Marquee({ items, className = '' }: { items: string[]; className?: string }) {
  const row = items.map((t, i) => (
    <span key={i}>
      {t}
      <i aria-hidden="true">✦</i>
    </span>
  ));
  return (
    <div className={`marquee ${className}`} aria-hidden="true">
      <div className="marquee-track">
        {row}
        {row}
      </div>
    </div>
  );
}
