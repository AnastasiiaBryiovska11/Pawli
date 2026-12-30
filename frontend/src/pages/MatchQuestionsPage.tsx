import { Link } from "react-router-dom";
import { AuthCard } from "../components/AuthCard";
import { MatchQuestions } from "../components/MatchQuestions";
import { Message } from "../components/Message";
import { Wave } from "../components/Wave";
import { useApi } from "../hooks/useApi";
import { useAuth } from "../hooks/useAuth";
import type { MatchAnswers } from "../types";

/** Питання підбору. Відповіді зберігаються в акаунті, тому гостя спершу просимо увійти. */
export function MatchQuestionsPage() {
  const { account, loading } = useAuth();

  if (loading) return null;
  if (!account) {
    return (
      <AuthCard title="Хто тобі підійде?" animal="cat" width="max-w-[640px]">
        <p className="mt-5">
          Дай відповідь на 9 коротких питань, і ми порахуємо збіг із кожною твариною. Увійди, щоб відповіді
          збереглися: проходити підбір треба лише один раз.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-6">
          <Link to="/login" className="button px-9 text-xl">Увійти</Link>
          <Link to="/register" className="text-link">Зареєструватися</Link>
        </div>
      </AuthCard>
    );
  }
  if (account.role !== "user") {
    return (
      <AuthCard title="Хто тобі підійде?" animal="dog" width="max-w-[640px]">
        <p className="mt-5">Підбір працює для людей, які шукають тварину. В акаунті притулку він не потрібен.</p>
        <Link to="/animals" className="button mt-6">Переглянути тварин</Link>
      </AuthCard>
    );
  }
  return <UserQuestions />;
}

function UserQuestions() {
  const { data, error, loading } = useApi<MatchAnswers | null>("/account/answers");

  return (
    <>
      <Wave className="text-sand" />
      <div className="bg-sand">
        {loading || error ? (
          <div className="container-page"><Message>{error ?? "Завантажуємо питання…"}</Message></div>
        ) : (
          <MatchQuestions saved={data} />
        )}
      </div>
    </>
  );
}
