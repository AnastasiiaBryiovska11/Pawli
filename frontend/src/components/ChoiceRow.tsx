interface Props {
  label: string;
  /** Назва поля, така сама, як колонка в базі */
  name: string;
  options: { value: string | number; label: string }[];
}

/** Питання з кнопками, серед яких можна вибрати лише одну. */
export function ChoiceRow({ label, name, options }: Props) {
  return (
    <fieldset className="grid items-center gap-x-6 gap-y-2 sm:grid-cols-[232px_1fr]">
      {/* float прибирає особливе розташування legend, інакше він не став би в колонку */}
      <legend className="float-left font-extrabold">{label}</legend>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => (
          <label
            key={option.value}
            className="pill relative has-checked:bg-brown has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-brown"
          >
            {/* Справжній перемикач прозорий і лежить на всій кнопці: працюють клавіатура і перевірка required */}
            <input
              type="radio"
              name={name}
              value={option.value}
              required
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
