import { Link, Navigate } from "react-router-dom";
import { AccountHeader } from "../../components/AccountHeader/AccountHeader";
import { AnimalCard } from "../../components/AnimalCard/AnimalCard";
import { Message } from "../../components/Message/Message";
import { useApi } from "../../hooks/useApi";
import { useAuth } from "../../hooks/useAuth";
import type { MatchResult } from "../../types";
import "./MatchPages.css";

/** Результат підбору. Хто ще не відповідав на питання, потрапляє спершу на них. */
export function MatchPage() {
  const { account, loading } = useAuth();

  if (loading) return null;
  if (account?.role !== "user") return <Navigate to="/match/questions" replace />;
  return <Results />;
}

function Results() {
  const { data, error } = useApi<MatchResult>("/match");

  if (!data) return <div className="container-page"><Message>{error ?? "Рахуємо збіг…"}</Message></div>;
  if (!data.answered) return <Navigate to="/match/questions" replace />;

  return (
    <>
      <AccountHeader title="Хто тобі підійде">
        <p className="match-note">Спершу ті, з ким збіг найбільший.</p>
        <p className="match-note"><Link to="/match/questions" className="text-link">Змінити відповіді</Link></p>
      </AccountHeader>
      <div className="container-page page-content">
        {data.other_species && (
          <p className="match-other-species">Тварин, яких ти шукаєш, зараз немає. Подивись на інших, можливо, хтось сподобається.</p>
        )}
        {data.animals.length === 0 && <Message>Зараз немає тварин, які шукають дім. Зазирни пізніше.</Message>}
        <div className="animal-grid">
          {data.animals.map((animal) => <AnimalCard key={animal.id} animal={animal} />)}
        </div>
      </div>
    </>
  );
}
