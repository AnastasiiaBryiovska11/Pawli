import { type ComponentProps, useId } from "react";

// Приймає всі звичайні властивості <input>: name, type, placeholder, required тощо
interface Props extends ComponentProps<"input"> {
  label: string;
}

/** Поле форми з підписом: вхід, реєстрація, форми кабінету. */
export function Field({ label, ...input }: Props) {
  // Унікальний id пов'язує підпис із полем: клік по підпису ставить курсор у поле
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="form-label">{label}</label>
      <input id={id} className="field" {...input} />
    </div>
  );
}
