import { Link, useNavigate } from "react-router-dom";
import { AuthCard } from "../components/AuthCard";
import { Field } from "../components/Field";
import { useAccount } from "../components/RequireAccount";
import { useAuth } from "../hooks/useAuth";
import { useForm } from "../hooks/useForm";

/** «Змінити дані». Пошти тут немає: вона належить входу, а не профілю. */
export function EditAccountPage() {
  const account = useAccount();
  const { updateAccount } = useAuth();
  const navigate = useNavigate();
  const isShelter = account.role === "shelter";

  const { message, sending, handleSubmit } = useForm(async (data) => {
    await updateAccount(data);
    navigate("/account");
  });

  return (
    <AuthCard title="Змінити дані" animal={isShelter ? "dog" : "cat"} width={isShelter ? "max-w-[820px]" : "max-w-[640px]"}>
      <form onSubmit={handleSubmit} className="mt-6">
        <div className={`grid gap-x-6 gap-y-5 ${isShelter ? "sm:grid-cols-2" : ""}`}>
          <Field
            label={isShelter ? "Назва притулку" : "Ім’я"}
            name="name"
            defaultValue={account.name}
            autoComplete={isShelter ? "organization" : "name"}
            maxLength={100}
            required
          />
          <Field
            label="Телефон"
            name="phone"
            type="tel"
            defaultValue={account.phone ?? ""}
            placeholder="+380"
            autoComplete="tel"
            pattern="\+?[0-9\s]{10,16}"
            title="Лише цифри, наприклад +380 67 123 45 67"
            required={isShelter}
          />
          <Field
            label="Місто"
            name="city"
            defaultValue={account.city ?? ""}
            placeholder="Львів"
            autoComplete="address-level2"
            maxLength={100}
            required={isShelter}
          />
          {isShelter && (
            <>
              <Field
                label="Адреса"
                name="address"
                defaultValue={account.address ?? ""}
                placeholder="Вулиця, будинок"
                autoComplete="street-address"
                maxLength={200}
                required
              />
              <label className="sm:col-span-2">
                <span className="mb-2 block font-extrabold">Про притулок</span>
                <textarea
                  name="description"
                  rows={4}
                  maxLength={2000}
                  defaultValue={account.description ?? ""}
                  placeholder="Про кого дбаєте і як допомагаєте"
                  className="field placeholder:text-brown/70"
                />
              </label>
            </>
          )}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-6">
          <button type="submit" disabled={sending} className="button px-9 text-xl disabled:opacity-60">
            {sending ? "Зачекай…" : "Зберегти"}
          </button>
          <Link to="/account" className="text-link">Скасувати</Link>
        </div>
      </form>
      <p role="status">{message && <span className="mt-4 block">{message}</span>}</p>
    </AuthCard>
  );
}
