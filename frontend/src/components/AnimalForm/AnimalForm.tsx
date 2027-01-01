import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApi } from "../../hooks/useApi";
import { useForm } from "../../hooks/useForm";
import { activityOptions, sexOptions, sizeOptions } from "../../lib/format";
import type { Animal, Species } from "../../types";
import { ChoiceRow } from "../ChoiceRow/ChoiceRow";
import { Field } from "../Field/Field";
import { OtherPhotosField } from "../OtherPhotosField/OtherPhotosField";
import { PhotoField } from "../PhotoField/PhotoField";
import { useAccount } from "../RequireAccount/RequireAccount";
import "./AnimalForm.css";

const yesNo = [{ value: "true", label: "Так" }, { value: "false", label: "Ні" }];
// «Не знаю» у базі стає null, і підбір пропускає цей критерій
const yesNoUnknown = [...yesNo, { value: "unknown", label: "Не знаю" }];

/** Значення з бази для кнопок «Так», «Ні», «Не знаю». Для нової тварини нічого не вибрано. */
const toAnswer = (value?: boolean | null) => (value === null ? "unknown" : value?.toString());

/** Сьогоднішня дата у вигляді 2026-12-30, як у полі з календарем. */
function today(): string {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

interface Props {
  /** Тварина, яку редагують. Для нової її немає, і поля порожні */
  animal?: Animal;
  /** Напис на кнопці */
  submitText: string;
  /** Надсилає форму на backend */
  save: (form: FormData) => Promise<unknown>;
}

/** Поля тварини: спільні для «Додати тварину» і «Редагувати тварину», для притулку і людини. */
export function AnimalForm({ animal, submitText, save }: Props) {
  const { role } = useAccount();
  const navigate = useNavigate();
  const { data: species, error: speciesError } = useApi<Species[]>("/species");
  // Поки список типів завантажується, показуємо тип самої тварини
  const types = species ?? (animal ? [animal.species] : []);
  // Звідси прийшли і сюди повернемося: у притулку тварини на окремій вкладці
  const back = role === "shelter" ? "/account/animals" : "/account";

  const [otherPhotos, setOtherPhotos] = useState<File[]>([]);

  // Через фото надсилаємо саму форму, а не JSON
  const { message, sending, handleSubmit } = useForm(async (_data, form) => {
    otherPhotos.forEach((file) => form.append("photos", file));
    await save(form);
    navigate(back);
  });

  return (
    <>
      {/* Назви полів (name) такі самі, як колонки в таблиці animals */}
      <form onSubmit={handleSubmit} className="form-body">
        <div className="animal-form-fields">
          <PhotoField name="photo" current={animal?.photos[0]?.url} />
          <div className="animal-form-main">
            <Field
              label="Ім’я"
              name="name"
              defaultValue={animal?.name}
              placeholder="Наприклад, Мурка"
              maxLength={100}
              required
            />
            <label>
              <span className="form-label">Тип</span>
              <select name="species_code" defaultValue={animal?.species.code ?? ""} className="field" required>
                <option value="" disabled>Обери зі списку</option>
                {types.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
              </select>
              {speciesError && <span role="status" className="animal-form-error">{speciesError}</span>}
            </label>
          </div>
          {/* Перше фото головне, воно у великому колі вище */}
          <OtherPhotosField saved={animal?.photos.slice(1) ?? []} files={otherPhotos} onChange={setOtherPhotos} />
          <Field
            label="Порода"
            name="breed"
            defaultValue={animal?.breed ?? ""}
            placeholder="Можна лишити порожнім"
            maxLength={100}
          />
          <Field
            label="Дата народження, можна приблизну"
            name="birth_date"
            type="date"
            defaultValue={animal?.birth_date}
            min="1950-01-01"
            max={today()}
            required
          />
          <Field
            label="Колір"
            name="color"
            defaultValue={animal?.color ?? ""}
            placeholder="Можна лишити порожнім"
            maxLength={100}
          />
          <label>
            <span className="form-label">Розмір</span>
            <select name="size" defaultValue={animal?.size ?? ""} className="field" required>
              <option value="" disabled>Обери зі списку</option>
              {sizeOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="form-wide">
            <span className="form-label">Опис</span>
            <textarea
              name="description"
              rows={4}
              maxLength={2000}
              defaultValue={animal?.description}
              placeholder="Кілька речень про тварину: характер, звички, історія"
              className="field"
              required
            />
          </label>
          <label className="form-wide">
            <span className="form-label">Умови передачі</span>
            <textarea
              name="transfer_terms"
              rows={3}
              maxLength={2000}
              defaultValue={animal?.transfer_terms ?? ""}
              placeholder="Наприклад: сітки на вікнах, договір, привеземо самі. Можна лишити порожнім"
              className="field"
            />
          </label>
        </div>

        <div className="animal-form-choices">
          <ChoiceRow label="Стать" name="sex" selected={animal?.sex} options={sexOptions} />
          <ChoiceRow label="Щеплення" name="vaccinated" selected={toAnswer(animal?.vaccinated)} options={yesNo} />
          <ChoiceRow
            label="Стерилізація"
            name="sterilized"
            selected={toAnswer(animal?.sterilized)}
            options={yesNo}
          />
        </div>

        <h2 className="animal-form-subtitle">Для сумісності</h2>
        <p>За цими відповідями рахуємо збіг із людиною</p>
        <div className="animal-form-choices">
          <ChoiceRow
            label="Активність"
            name="activity_level"
            selected={animal?.activity_level ?? undefined}
            options={activityOptions}
          />
          <ChoiceRow
            label="Може жити в домі"
            name="indoor"
            selected={toAnswer(animal?.indoor)}
            options={yesNoUnknown}
          />
          <ChoiceRow
            label="Привчена до лотка чи команд"
            name="trained"
            selected={toAnswer(animal?.trained)}
            options={yesNoUnknown}
          />
          <ChoiceRow
            label="Ладнає з дітьми"
            name="good_with_children"
            selected={toAnswer(animal?.good_with_children)}
            options={yesNoUnknown}
          />
          <ChoiceRow
            label="Ладнає з тваринами"
            name="good_with_pets"
            selected={toAnswer(animal?.good_with_pets)}
            options={yesNoUnknown}
          />
          <ChoiceRow
            label="Особливий догляд"
            name="has_special_needs"
            selected={toAnswer(animal?.has_special_needs)}
            options={yesNo}
          />
        </div>

        <div className="form-actions animal-form-actions">
          <button type="submit" disabled={sending} className="button button-large">
            {sending ? "Зберігаємо…" : submitText}
          </button>
          <Link to={back} className="text-link">Скасувати</Link>
        </div>
      </form>
      <p role="status">{message && <span className="form-message">{message}</span>}</p>
    </>
  );
}
