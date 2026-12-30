import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { apiPost } from "../../api/client";
import { AccountHeader } from "../../components/AccountHeader/AccountHeader";
import { AnimalPhoto } from "../../components/AnimalPhoto/AnimalPhoto";
import { EarCard } from "../../components/EarCard/EarCard";
import { Field } from "../../components/Field/Field";
import { Message } from "../../components/Message/Message";
import { useAccount } from "../../components/RequireAccount/RequireAccount";
import { useApi } from "../../hooks/useApi";
import { useAuth } from "../../hooks/useAuth";
import { useForm } from "../../hooks/useForm";
import { formatAge, formatOwner, formatSpecies } from "../../lib/format";
import type { Animal } from "../../types";
import "./ApplyPages.css";

/** «Запит на усиновлення»: людина розповідає про себе власнику тварини. */
export function ApplyPage() {
  const { id } = useParams();
  const account = useAccount();
  const { data: animal, error } = useApi<Animal>(`/animals/${id}`);

  if (!animal) return <div className="container-page"><Message>{error ?? "Завантажуємо…"}</Message></div>;
  // Кому запит подати не можна, той бачить пояснення на сторінці тварини
  if (account.role !== "user" || animal.owner.id === account.id || animal.status !== "available") {
    return <Navigate to={`/animals/${animal.id}`} replace />;
  }

  return (
    <>
      <AccountHeader title="Запит на усиновлення">
        <p className="apply-back"><Link to={`/animals/${animal.id}`} className="text-link">Назад до тварини</Link></p>
      </AccountHeader>
      <div className="container-page page-content apply-columns">
        <ApplyForm animal={animal} />
        <AnimalSummary animal={animal} />
      </div>
    </>
  );
}

function ApplyForm({ animal }: { animal: Animal }) {
  const account = useAccount();
  const { updateAccount } = useAuth();
  const navigate = useNavigate();
  const owner = animal.owner.role === "shelter" ? "притулок" : "власник";

  const { message, sending, handleSubmit } = useForm(async ({ name, phone, motivation, preferred_time }) => {
    // Ім'я й телефон належать акаунту, тому зберігаємо їх там, а не в запиті
    if (name !== account.name || phone !== account.phone) {
      await updateAccount({ name, phone, city: account.city });
    }
    await apiPost("/applications", { animal_id: animal.id, motivation, preferred_time });
    navigate("/request-sent", { replace: true });
  });

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid form-grid-two">
        <Field label="Твоє ім’я" name="name" defaultValue={account.name} autoComplete="name" maxLength={100} required />
        <Field
          label="Телефон"
          name="phone"
          type="tel"
          defaultValue={account.phone ?? ""}
          placeholder="+380"
          autoComplete="tel"
          pattern="\+?[0-9\s]{10,16}"
          title="Лише цифри, наприклад +380 67 123 45 67"
          required
        />
        <label className="form-wide">
          <span className="form-label">Чому ти хочеш забрати цю тварину?</span>
          <textarea
            name="motivation"
            rows={4}
            maxLength={2000}
            placeholder="Кілька речень про тебе й дім, який на неї чекає"
            className="field"
            required
          />
        </label>
        <div className="form-wide">
          <Field
            label="Коли тобі зручно познайомитися?"
            name="preferred_time"
            placeholder="Наприклад, субота після 11:00"
            maxLength={200}
            required
          />
        </div>
      </div>
      <label className="apply-consent">
        <input type="checkbox" required />
        <span>Погоджуюся, що {owner} побачить ці дані, мою пошту й відповіді з підбору</span>
      </label>
      <div className="form-actions">
        <button type="submit" disabled={sending} className="button button-large">
          {sending ? "Надсилаємо…" : "Надіслати запит"}
        </button>
      </div>
      <p role="status">{message && <span className="form-message">{message}</span>}</p>
    </form>
  );
}

/** Картка праворуч: кого людина хоче забрати і що буде після запиту. */
function AnimalSummary({ animal }: { animal: Animal }) {
  return (
    <EarCard color="beige">
      <AnimalPhoto animal={animal} className="apply-animal-photo" />
      <h2 className="card-title apply-animal-name">{animal.name}</h2>
      <p>{formatSpecies(animal.species.name, animal.sex)}, {formatAge(animal.birth_date)}</p>
      <p>{formatOwner(animal.owner)}</p>
      <h3 className="apply-next-title">Що буде далі</h3>
      <p>
        {animal.owner.role === "shelter" ? "Притулок" : "Власник"} прочитає запит, призначить знайомство й напише
        тобі в кабінеті. Там же буде видно статус.
      </p>
    </EarCard>
  );
}
