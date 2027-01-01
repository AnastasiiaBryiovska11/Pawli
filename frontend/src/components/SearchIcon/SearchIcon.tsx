import "./SearchIcon.css";

/** Лупа в полі пошуку. */
export function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="search-icon" aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" />
      <path d="M15.5 15.5L22 22" strokeLinecap="round" />
    </svg>
  );
}
