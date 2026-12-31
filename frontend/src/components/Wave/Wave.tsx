import "./Wave.css";

/** Хвиля між секціями. Кольори (wave-sand тощо) описані у Wave.css. */
export function Wave({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1280 101"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`wave ${className}`}
    >
      <path d="M0 62C187 9 382 18 613 52C844 86 1076 87 1280 26V101H0Z" />
    </svg>
  );
}
