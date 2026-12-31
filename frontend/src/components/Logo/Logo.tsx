import { Link } from "react-router-dom";
import "./Logo.css";

// Назва Pawli вже намальована в логотипі, тому окремого тексту немає.
// Біле коло потрібне для підвалу: там темні лінії злилися б із коричневим тлом.
export function Logo() {
  return (
    <Link to="/" className="logo">
      <img src="/logo.webp" alt="Pawli, на головну" className="logo-image" />
    </Link>
  );
}
