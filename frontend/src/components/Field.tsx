import { type ComponentProps, useId } from "react";

// Приймає всі звичайні властивості <input>: name, type, placeholder, required тощо
interface Props extends ComponentProps<"input"> {
  label: string;
}

/** Поле форми з підписом: вхід, реєстрація, «Змінити дані». */
export function Field({ label, ...input }: Props) {
  // Унікальний id пов'язує підпис із полем: клік по підпису ставить курсор у поле
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-extrabold">{label}</label>
      <input id={id} className="field placeholder:text-brown/70" {...input} />
    </div>
  );
}
