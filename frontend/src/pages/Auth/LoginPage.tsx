import { Link, Navigate } from "react-router-dom";
import { AuthCard } from "../../components/AuthCard/AuthCard";
import { Field } from "../../components/Field/Field";
import { GoogleButton } from "../../components/GoogleButton/GoogleButton";
import { useAuth } from "../../hooks/useAuth";
import { useAuthForm } from "../../hooks/useAuthForm";
import "./AuthPages.css";

export function LoginPage() {
  const { account, new_user } = useAuth();
  const { message, sending, handleSubmit, handleGoogle } = useAuthForm("/auth/login");

  // Після входу чи реєстрації, або якщо людина вже ввійшла
  if (account) return <Navigate to="/account" replace />;
  if (new_user) return <Navigate to="/register" replace />;

  return (
    <AuthCard title="Увійти" animal="dog" width="small">
      <form onSubmit={handleSubmit} className="form-body auth-login">
        <Field label="Пошта" name="email" type="email" placeholder="name@example.com" autoComplete="email" required />
        <Field label="Пароль" name="password" type="password" placeholder="Твій пароль" autoComplete="current-password" required />

        <div className="auth-buttons">
          <button type="submit" disabled={sending} className="button button-medium">
            {sending ? "Зачекай…" : "Увійти"}
          </button>
          <GoogleButton onClick={handleGoogle} />
        </div>
      </form>

      <p role="status">{message && <span className="form-message">{message}</span>}</p>
      <p className="auth-note">
        Ще немає акаунта? <Link to="/register" className="text-link">Зареєструватися</Link>
      </p>
    </AuthCard>
  );
}
