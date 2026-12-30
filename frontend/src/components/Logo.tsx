import { Link } from "react-router-dom";

// Назва Pawli вже намальована в логотипі, тому окремого тексту немає.
// Біле коло потрібне для підвалу: там темні лінії злилися б із коричневим тлом.
export function Logo() {
  return (
    <Link to="/" className="shrink-0 rounded-full">
      <img src="/logo.webp" alt="Pawli, на головну" className="size-20 rounded-full bg-white" />
    </Link>
  );
}
