import { Link, useNavigate } from "react-router-dom";
import { AuthCard } from "../../components/AuthCard/AuthCard";
import { Field } from "../../components/Field/Field";
import { PhotoField } from "../../components/PhotoField/PhotoField";
import { useAccount } from "../../components/RequireAccount/RequireAccount";
import { useAuth } from "../../hooks/useAuth";
import { useForm } from "../../hooks/useForm";
import "./EditAccountPage.css";

/** «Змінити дані». Пошти тут немає: вона належить входу, а не профілю. */
export function EditAccountPage() {
  const account = useAccount();
  const { updateAccount } = useAuth();
  const navigate = useNavigate();
  const isShelter = account.role === "shelter";

  const { message, sending, handleSubmit } = useForm(async (_data, form) => {
    // Через фото надсилаємо саму форму, а не JSON
    await updateAccount(form);
    navigate("/account");
  });

  return (
    <AuthCard title="Змінити дані" animal={isShelter ? "dog" : "cat"} width={isShelter ? "large" : "medium"}>
      <form onSubmit={handleSubmit} className="form-body">
        <div className="edit-account-photo">
          <PhotoField name="photo" current={account.photo_url ?? undefined} />
          <p>
            {isShelter
              ? "Фото або логотип. Його побачать на головній і на сторінці притулку."
              : "Твоє фото. Його бачать усі на сторінці з твоїми тваринами. Поки не додаси своє, там буде фото з Google, якщо воно є."}
          </p>
        </div>
        <div className={isShelter ? "form-grid form-grid-two" : "form-grid"}>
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
              <label className="form-wide">
                <span className="form-label">Про притулок</span>
                <textarea
                  name="description"
                  rows={4}
                  maxLength={2000}
                  defaultValue={account.description ?? ""}
                  placeholder="Про кого дбаєте і як допомагаєте"
                  className="field"
                />
              </label>
            </>
          )}
        </div>
        <div className="form-actions">
          <button type="submit" disabled={sending} className="button button-medium">
            {sending ? "Зачекай…" : "Зберегти"}
          </button>
          <Link to="/account" className="text-link">Скасувати</Link>
        </div>
      </form>
      <p role="status">{message && <span className="form-message">{message}</span>}</p>
    </AuthCard>
  );
}
