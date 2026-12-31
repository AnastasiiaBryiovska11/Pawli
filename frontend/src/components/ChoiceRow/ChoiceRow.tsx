import "./ChoiceRow.css";

interface Props {
  label: string;
  /** Назва поля, така сама, як колонка в базі */
  name: string;
  options: { value: string; label: string }[];
  /** Що вибрано спочатку, коли дані вже є */
  selected?: string;
}

/** Питання з кнопками, серед яких можна вибрати лише одну. */
export function ChoiceRow({ label, name, options, selected }: Props) {
  return (
    <fieldset className="choice-row">
      <legend className="choice-row-label">{label}</legend>
      <div className="pill-group">
        {options.map((option) => (
          <label key={option.value} className="pill focus-frame choice-row-option">
            {/* Справжній перемикач прозорий і лежить на всій кнопці: працюють клавіатура і перевірка required */}
            <input
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={option.value === selected}
              required
              className="radio-cover"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
