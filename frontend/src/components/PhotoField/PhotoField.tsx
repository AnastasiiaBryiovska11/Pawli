import { type ChangeEvent, useEffect, useState } from "react";
import { photoProblem, photoTypes } from "../../lib/photo";
import { PlusIcon } from "../PlusIcon/PlusIcon";
import "./PhotoField.css";

interface Props {
  name: string;
  /** Посилання на фото, яке вже збережено */
  current?: string;
}

/** Коло «Додати фото». Після вибору показує фото ще до збереження. */
export function PhotoField({ name, current }: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Звільняємо пам'ять, коли фото замінили або форму закрили
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  // Нове фото, а поки його не вибрали, те, що вже є
  const shown = preview ?? current;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    const problem = file ? photoProblem(file) : "";

    if (problem) input.value = ""; // невдалий файл не надсилаємо
    setError(problem);
    // Тимчасова адреса файлу, яка працює лише в цій вкладці
    setPreview(file && !problem ? URL.createObjectURL(file) : null);
  }

  return (
    <div>
      <label className="focus-frame photo-field">
        {shown ? (
          <img src={shown} alt="Фото, натисни, щоб замінити" className="photo-field-preview" />
        ) : (
          <span className="photo-field-empty">
            <PlusIcon />
            <span>Додати фото</span>
          </span>
        )}
        <input type="file" name={name} accept={photoTypes} onChange={handleChange} className="sr-only" />
      </label>
      <p role="status">{error && <span className="photo-field-error">{error}</span>}</p>
    </div>
  );
}
