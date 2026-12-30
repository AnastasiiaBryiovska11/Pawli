import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { AuthCard } from "../components/AuthCard";
import { Field } from "../components/Field";
import { GoogleButton } from "../components/GoogleButton";
import { useAuth } from "../hooks/useAuth";
import { useAuthForm } from "../hooks/useAuthForm";

// Значення збігаються з кодами ролей у таблиці roles
type Role = "user" | "shelter";

const roles: { value: Role; label: string }[] = [
  { value: "user", label: "Шукаю тварину" },
  { value: "shelter", label: "Представляю притулок" },
];

/**
 * Створення акаунта. Якщо людина щойно ввійшла через Google (new_user),
 * це «Заверши реєстрацію»: пошту вже знаємо, а пароль не потрібен.
 */
export function RegisterPage() {
  const [role, setRole] = useState<Role>("user");
  const { account, new_user, loading, logout } = useAuth();
  const { message, sending, handleSubmit, handleGoogle } = useAuthForm(
    new_user ? "/auth/complete" : "/auth/register",
  );
  const isShelter = role === "shelter";

  // Після входу чи реєстрації, або якщо людина вже ввійшла
  if (account) return <Navigate to="/account" replace />;

  if (loading) return null;

  return (
    <AuthCard
      title={new_user ? "Заверши реєстрацію" : "Створити акаунт"}
      animal={isShelter ? "dog" : "cat"}
      width={isShelter ? "max-w-[820px]" : "max-w-[640px]"}
    >
      <form onSubmit={handleSubmit} className="mt-5">
        <fieldset>
          <legend className="mb-2 font-extrabold">Хто ти?</legend>
          <div className="flex flex-wrap gap-3">
            {roles.map(({ value, label }) => (
              <label
                key={value}
                className="cursor-pointer rounded-full border-2 border-brown px-6 py-3 font-extrabold has-checked:bg-brown has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-brown"
              >
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={() => setRole(value)}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Назви полів (name) такі самі, як колонки в базі */}
        <div className={`mt-6 grid gap-x-6 gap-y-5 ${isShelter ? "sm:grid-cols-2" : ""}`}>
          {/* key очищає поле, коли змінюється роль: ім'я людини не стане назвою притулку */}
          <Field
            key={role}
            label={isShelter ? "Назва притулку" : "Ім’я"}
            name="name"
            placeholder={isShelter ? "Наприклад, Теплий дім" : "Як до тебе звертатися"}
            autoComplete={isShelter ? "organization" : "name"}
            // Ім'я з Google підставляємо людині, а назву притулку треба вписати
            defaultValue={isShelter ? "" : new_user?.name}
            required
          />
          {isShelter && (
            <>
              <Field label="Місто" name="city" placeholder="Львів" autoComplete="address-level2" required />
              <Field label="Адреса" name="address" placeholder="Вулиця, будинок" autoComplete="street-address" required />
              <Field
                label="Телефон"
                name="phone"
                type="tel"
                placeholder="+380"
                autoComplete="tel"
                pattern="\+?[0-9\s]{10,16}"
                title="Лише цифри, наприклад +380 67 123 45 67"
                required
              />
            </>
          )}
          {!new_user && (
            <>
              <Field label="Пошта" name="email" type="email" placeholder="name@example.com" autoComplete="email" required />
              <Field
                label="Пароль"
                name="password"
                type="password"
                placeholder="Щонайменше 8 символів"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </>
          )}
        </div>

        <div className="mt-6 flex flex-wrap justify-between gap-4">
          <button type="submit" disabled={sending} className="button px-9 text-xl disabled:opacity-60">
            {sending ? "Зачекай…" : "Зареєструватися"}
          </button>
          {!new_user && <GoogleButton onClick={handleGoogle} />}
        </div>
      </form>

      <p role="status">{message && <span className="mt-4 block">{message}</span>}</p>
      {new_user ? (
        <p className="mt-5">
          Вхід виконано: {new_user.email}.{" "}
          <button type="button" onClick={logout} className="text-link cursor-pointer">Вийти</button>
        </p>
      ) : (
        <p className="mt-5">
          Вже є акаунт? <Link to="/login" className="text-link">Увійти</Link>
        </p>
      )}
    </AuthCard>
  );
}
