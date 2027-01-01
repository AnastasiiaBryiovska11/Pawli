import { Link } from "react-router-dom";
import { AuthCard } from "../../components/AuthCard/AuthCard";
import { MatchQuestions } from "../../components/MatchQuestions/MatchQuestions";
import { Message } from "../../components/Message/Message";
import { Wave } from "../../components/Wave/Wave";
import { useApi } from "../../hooks/useApi";
import { useAuth } from "../../hooks/useAuth";
import type { MatchAnswers } from "../../types";
import "./MatchPages.css";

/** Питання підбору. Відповіді зберігаються в акаунті, тому гостя спершу просимо увійти. */
export function MatchQuestionsPage() {
  const { account, loading } = useAuth();

  if (loading) return null;
  if (!account) {
    return (
      <AuthCard title="Хто тобі підійде?" animal="cat" width="medium">
        <p className="match-intro">
          Дай відповідь на 9 коротких питань, і ми порахуємо збіг із кожною твариною. Увійди, щоб відповіді
          збереглися: проходити підбір треба лише один раз.
        </p>
        <div className="form-actions">
          <Link to="/login" className="button button-medium">Увійти</Link>
          <Link to="/register" className="text-link">Зареєструватися</Link>
        </div>
      </AuthCard>
    );
  }
  if (account.role !== "user") {
    return (
      <AuthCard title="Хто тобі підійде?" animal="dog" width="medium">
        <p className="match-intro">Підбір працює для людей, які шукають тварину. В акаунтах притулку й адміністратора він не потрібен.</p>
        <Link to="/animals" className="button match-button">Переглянути тварин</Link>
      </AuthCard>
    );
  }
  return <UserQuestions />;
}

function UserQuestions() {
  const { data, error, loading } = useApi<MatchAnswers | null>("/account/answers");

  return (
    <>
      <Wave className="wave-sand" />
      <div className="sand-background">
        {loading || error ? (
          <div className="container-page"><Message>{error ?? "Завантажуємо питання…"}</Message></div>
        ) : (
          <MatchQuestions saved={data} />
        )}
      </div>
    </>
  );
}
