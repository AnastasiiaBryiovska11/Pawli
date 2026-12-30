import { Link } from "react-router-dom";
import { useApi } from "../hooks/useApi";
import { formatAnswers } from "../lib/format";
import type { MatchAnswers } from "../types";
import { EarCard } from "./EarCard";

/** Картка «Мої відповіді»: що людина сказала про себе в підборі. */
export function MyAnswers() {
  const { data, error, loading } = useApi<MatchAnswers | null>("/account/answers");

  return (
    <EarCard className="text-beige">
      <h2 className="text-3xl sm:text-3xl">Мої відповіді</h2>
      <p className="mt-3 text-base">За ними рахуємо збіг із тваринами</p>
      {loading && <p role="status" className="mt-4">Завантажуємо…</p>}
      {error && <p role="status" className="mt-4">{error}</p>}
      {data && (
        <dl className="mt-4 grid gap-3">
          {formatAnswers(data).map(([question, answer]) => (
            <div key={question}>
              <dt className="text-base">{question}</dt>
              <dd className="font-extrabold">{answer}</dd>
            </div>
          ))}
        </dl>
      )}
      {!loading && !error && (
        <Link to="/match/questions" className="text-link mt-5 inline-block">{data ? "Змінити відповіді" : "Пройти підбір"}</Link>
      )}
    </EarCard>
  );
}
