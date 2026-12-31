import "./AccountIcon.css";

/** Іконка людини з макета: посилання на кабінет у шапці. */
export function AccountIcon() {
  return (
    <svg
      viewBox="0 0 48 55"
      className="account-icon"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="24" cy="13" r="11.5" />
      <path d="M1.5 53.5v-6.5a11 11 0 0 1 11-11h23a11 11 0 0 1 11 11v6.5" />
    </svg>
  );
}
