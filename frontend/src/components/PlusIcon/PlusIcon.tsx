import "./PlusIcon.css";

/** Плюс: стоїть у колі, куди можна додати фото. */
export function PlusIcon() {
  return (
    <svg viewBox="0 0 44 44" className="plus-icon" aria-hidden="true">
      <path d="M22 3v38M3 22h38" strokeLinecap="round" />
    </svg>
  );
}
