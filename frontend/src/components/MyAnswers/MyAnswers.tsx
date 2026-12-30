import { Link } from "react-router-dom";
import { useApi } from "../../hooks/useApi";
import { formatAnswers } from "../../lib/format";
import type { MatchAnswers } from "../../types";
import { EarCard } from "../EarCard/EarCard";
import "./MyAnswers.css";

/** Картка «Мої відповіді»: що людина сказала про себе в підборі. */
export function MyAnswers() {
  const { data, error, loading } = useApi<MatchAnswers | null>("/account/answers");

  return (
    <EarCard color="beige">
      <h2 className="card-title">Мої відповіді</h2>
      <p className="my-answers-note">За ними рахуємо збіг із тваринами</p>
      {loading && <p role="status" className="my-answers-status">Завантажуємо…</p>}
      {error && <p role="status" className="my-answers-status">{error}</p>}
      {data && (
        <dl className="my-answers-list">
          {formatAnswers(data).map(([question, answer]) => (
            <div key={question}>
              <dt>{question}</dt>
              <dd>{answer}</dd>
            </div>
          ))}
        </dl>
      )}
      {!loading && !error && (
        <Link to="/match/questions" className="text-link my-answers-link">{data ? "Змінити відповіді" : "Пройти підбір"}</Link>
      )}
    </EarCard>
  );
}
