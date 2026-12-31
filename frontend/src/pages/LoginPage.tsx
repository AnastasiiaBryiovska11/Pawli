import { Link, Navigate } from "react-router-dom";
import { AuthCard } from "../components/AuthCard";
import { Field } from "../components/Field";
import { GoogleButton } from "../components/GoogleButton";
import { useAuth } from "../hooks/useAuth";
import { useAuthForm } from "../hooks/useAuthForm";

export function LoginPage() {
  const { account, new_user } = useAuth();
  const { message, sending, handleSubmit, handleGoogle } = useAuthForm("/auth/login");

  // Після входу чи реєстрації, або якщо людина вже ввійшла
  if (account) return <Navigate to="/account" replace />;
  if (new_user) return <Navigate to="/register" replace />;

  return (
    <AuthCard title="Увійти" animal="dog" width="max-w-[560px]">
      <form onSubmit={handleSubmit} className="mt-6 grid gap-5">
        <Field label="Пошта" name="email" type="email" placeholder="name@example.com" autoComplete="email" required />
        <Field label="Пароль" name="password" type="password" placeholder="Твій пароль" autoComplete="current-password" required />

        <div className="flex flex-wrap justify-between gap-4">
          <button type="submit" disabled={sending} className="button px-9 text-xl disabled:opacity-60">
            {sending ? "Зачекай…" : "Увійти"}
          </button>
          <GoogleButton onClick={handleGoogle} />
        </div>
      </form>

      <p role="status">{message && <span className="mt-4 block">{message}</span>}</p>
      <p className="mt-5">
        Ще немає акаунта? <Link to="/register" className="text-link">Зареєструватися</Link>
      </p>
    </AuthCard>
  );
}
