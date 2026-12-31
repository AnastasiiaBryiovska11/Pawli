import { Link } from "react-router-dom";

// Назва Pawli вже намальована в логотипі, тому окремого тексту немає.
// Біле коло потрібне для підвалу: там темні лінії злилися б із коричневим тлом.
export function Logo() {
  return (
    <Link to="/" className="shrink-0 rounded-full">
      <img src="/logo.webp" alt="Pawli, на головну" width={112} height={112} className="size-28 rounded-full bg-white" />
    </Link>
  );
}
