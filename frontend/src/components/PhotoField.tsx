import { type ChangeEvent, useEffect, useState } from "react";

const types = ["image/jpeg", "image/png", "image/webp"];
const maxMb = 10;

/** Коло «Додати фото». Після вибору показує фото ще до збереження. */
export function PhotoField({ name }: { name: string }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Звільняємо пам'ять, коли фото замінили або форму закрили
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    let problem = "";
    if (file && !types.includes(file.type)) problem = "Підійде лише JPG, PNG або WebP";
    else if (file && file.size > maxMb * 1024 * 1024) problem = `Фото завелике, вибери до ${maxMb} МБ`;

    if (problem) input.value = ""; // невдалий файл не надсилаємо
    setError(problem);
    // Тимчасова адреса файлу, яка працює лише в цій вкладці
    setPreview(file && !problem ? URL.createObjectURL(file) : null);
  }

  return (
    <div>
      <label className="relative grid size-[210px] cursor-pointer place-items-center overflow-hidden rounded-full bg-beige has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-brown">
        {preview ? (
          <img src={preview} alt="Вибране фото, натисни, щоб замінити" className="size-full object-cover" />
        ) : (
          <span className="grid justify-items-center gap-4 font-extrabold">
            <svg viewBox="0 0 44 44" aria-hidden="true" className="size-11 fill-none stroke-current stroke-5">
              <path d="M22 3v38M3 22h38" strokeLinecap="round" />
            </svg>
            Додати фото
          </span>
        )}
        <input type="file" name={name} accept={types.join(",")} onChange={handleChange} className="sr-only" />
      </label>
      <p role="status">{error && <span className="mt-2 block">{error}</span>}</p>
    </div>
  );
}
