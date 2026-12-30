import { Link, useNavigate } from "react-router-dom";
import { apiPostForm } from "../api/client";
import { AuthCard } from "../components/AuthCard";
import { ChoiceRow } from "../components/ChoiceRow";
import { Field } from "../components/Field";
import { PhotoField } from "../components/PhotoField";
import { useAccount } from "../components/RequireAccount";
import { useApi } from "../hooks/useApi";
import { useForm } from "../hooks/useForm";
import { formatSex, formatSize } from "../lib/format";
import type { Species } from "../types";

const yesNo = [{ value: "true", label: "Так" }, { value: "false", label: "Ні" }];
// «Не знаю» у базі стає null, і підбір пропускає цей критерій
const yesNoUnknown = [...yesNo, { value: "unknown", label: "Не знаю" }];

/** Сьогоднішня дата у вигляді 2026-12-30, як у полі з календарем. */
function today(): string {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

/** «Додати тварину». Форма одна для притулку і людини. */
export function AddAnimalPage() {
  const { role } = useAccount();
  const navigate = useNavigate();
  const { data: species, error: speciesError } = useApi<Species[]>("/species");
  // Звідси прийшли і сюди повернемося: у притулку тварини на окремій вкладці
  const back = role === "shelter" ? "/account/animals" : "/account";

  // Через фото надсилаємо саму форму, а не JSON
  const { message, sending, handleSubmit } = useForm(async (_data, form) => {
    await apiPostForm("/account/animals", form);
    navigate(back);
  });

  return (
    <AuthCard title="Додати тварину" animal="cat" width="max-w-[940px]">
      {/* Назви полів (name) такі самі, як колонки в таблиці animals */}
      <form onSubmit={handleSubmit} className="mt-6">
        <div className="grid gap-x-12 gap-y-5 sm:grid-cols-2">
          <PhotoField name="photo" />
          <div className="grid content-start gap-y-5">
            <Field label="Ім’я" name="name" placeholder="Наприклад, Мурка" maxLength={100} required />
            <label>
              <span className="mb-2 block font-extrabold">Тип</span>
              <select name="species_id" defaultValue="" className="field" required>
                <option value="" disabled>Обери зі списку</option>
                {species?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              {speciesError && <span role="status" className="mt-2 block">{speciesError}</span>}
            </label>
          </div>
          <Field label="Порода" name="breed" placeholder="Можна лишити порожнім" maxLength={100} />
          <Field
            label="Дата народження, можна приблизну"
            name="birth_date"
            type="date"
            min="1950-01-01"
            max={today()}
            required
          />
          <Field label="Колір" name="color" placeholder="Можна лишити порожнім" maxLength={100} />
          <label>
            <span className="mb-2 block font-extrabold">Розмір</span>
            <select name="size" defaultValue="" className="field" required>
              <option value="" disabled>Обери зі списку</option>
              {[1, 2, 3].map((size) => <option key={size} value={size}>{formatSize(size)}</option>)}
            </select>
          </label>
          <label className="sm:col-span-2">
            <span className="mb-2 block font-extrabold">Опис</span>
            <textarea
              name="description"
              rows={4}
              maxLength={2000}
              placeholder="Кілька речень про тварину: характер, звички, історія"
              className="field placeholder:text-brown/70"
              required
            />
          </label>
        </div>

        <div className="mt-6 grid gap-3.5">
          <ChoiceRow label="Стать" name="sex" options={[{ value: 1, label: formatSex(1) }, { value: 0, label: formatSex(0) }]} />
          <ChoiceRow label="Щеплення" name="vaccinated" options={yesNo} />
          <ChoiceRow label="Стерилізація" name="sterilized" options={yesNo} />
        </div>

        <h2 className="mt-9 text-[32px] sm:text-[32px]">Для сумісності</h2>
        <p>За цими відповідями рахуємо збіг із людиною</p>
        <div className="mt-6 grid gap-3.5">
          <ChoiceRow
            label="Активність"
            name="activity_level"
            options={[{ value: 1, label: "Низька" }, { value: 2, label: "Середня" }, { value: 3, label: "Висока" }]}
          />
          <ChoiceRow label="Може жити в домі" name="indoor" options={yesNoUnknown} />
          <ChoiceRow label="Привчена до лотка чи команд" name="trained" options={yesNoUnknown} />
          <ChoiceRow label="Ладнає з дітьми" name="good_with_children" options={yesNoUnknown} />
          <ChoiceRow label="Ладнає з тваринами" name="good_with_pets" options={yesNoUnknown} />
          <ChoiceRow label="Особливий догляд" name="has_special_needs" options={yesNo} />
        </div>

        <div className="mt-9 flex flex-wrap items-center gap-6">
          <button type="submit" disabled={sending} className="button px-9 py-4 text-xl disabled:opacity-60">
            {sending ? "Зберігаємо…" : "Зберегти тварину"}
          </button>
          <Link to={back} className="text-link">Скасувати</Link>
        </div>
      </form>
      <p role="status">{message && <span className="mt-4 block">{message}</span>}</p>
    </AuthCard>
  );
}
