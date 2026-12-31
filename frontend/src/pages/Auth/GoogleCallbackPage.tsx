import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { AuthCard } from "../../components/AuthCard/AuthCard";
import { useAuth } from "../../hooks/useAuth";
import { takeVerifier } from "../../lib/google";
import "./AuthPages.css";

/** Сюди людина повертається від Google. В адресі є одноразовий код, його міняємо на вхід. */
export function GoogleCallbackPage() {
  const [params] = useSearchParams();
  const { account, new_user, signIn } = useAuth();
  const [error, setError] = useState("");
  // Під час розробки React запускає ефект двічі, а код діє лише один раз
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const code = params.get("code");
    const verifier = takeVerifier();
    if (!code || !verifier) {
      setError("Вхід через Google не завершено. Спробуй ще раз.");
      return;
    }
    signIn("/auth/google/finish", { code, verifier }).catch((err: Error) => setError(err.message));
    // Код від Google діє один раз, тому ефект запускаємо лише під час відкриття сторінки
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (account) return <Navigate to="/account" replace />;
  if (new_user) return <Navigate to="/register" replace />;

  return (
    <AuthCard title="Вхід через Google" animal="cat" width="small">
      <p role="status" className="auth-note">{error || "Зачекай, перевіряємо вхід…"}</p>
      {error && <Link to="/login" className="button auth-button">Повернутися до входу</Link>}
    </AuthCard>
  );
}
