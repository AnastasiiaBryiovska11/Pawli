// Правила для фото. Такі самі перевіряє backend у services/photos.ts.
const types = ["image/jpeg", "image/png", "image/webp"];
const maxMb = 10;

/** Для поля вибору файлу: показує лише ці формати. */
export const photoTypes = types.join(",");

/** Чому файл не підходить. Порожній рядок, якщо все добре. */
export function photoProblem(file: File): string {
  if (!types.includes(file.type)) return "Підійде лише JPG, PNG або WebP";
  if (file.size > maxMb * 1024 * 1024) return `Фото завелике, вибери до ${maxMb} МБ`;
  return "";
}
