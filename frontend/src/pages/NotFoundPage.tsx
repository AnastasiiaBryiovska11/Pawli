import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <>
      <h1>Такої сторінки немає</h1>
      <p className="mt-4 text-lg">Можливо, посилання застаріло або в адресі є помилка.</p>
      <Link to="/animals" className="button mt-6">Перейти до тварин</Link>
    </>
  );
}
