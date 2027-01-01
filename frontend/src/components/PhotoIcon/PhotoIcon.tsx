import "./PhotoIcon.css";

/** Значок картинки: стоїть там, де ще немає фото тварини чи притулку. */
export function PhotoIcon() {
  return (
    <svg viewBox="0 0 64 64" className="photo-icon" aria-hidden="true">
      <rect x="8" y="12" width="48" height="40" rx="8" />
      <circle cx="22" cy="26" r="5" />
      <path d="M10 46l14-12 9 8 9-10 13 13" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
