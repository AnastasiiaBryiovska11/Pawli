import { Link } from "react-router-dom";
import "./NotFoundPage.css";

export function NotFoundPage() {
  return (
    <>
      <h1>Такої сторінки немає</h1>
      <p className="not-found-text">Можливо, посилання застаріло або в адресі є помилка.</p>
      <Link to="/animals" className="button not-found-button">Перейти до тварин</Link>
    </>
  );
}
