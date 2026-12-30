/** Хвиля між секціями. Колір - це колір секції, яка починається під хвилею. */
export function Wave({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1280 101"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`-mb-px block h-14 w-full fill-current sm:h-25 ${className}`}
    >
      <path d="M0 62C187 9 382 18 613 52C844 86 1076 87 1280 26V101H0Z" />
    </svg>
  );
}
