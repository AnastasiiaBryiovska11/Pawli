import type { ErrorRequestHandler, RequestHandler } from "express";

/** Помилка з HTTP-кодом: throw new HttpError(404, "Тварину не знайдено") */
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "Такої адреси в API немає" });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Помилка сервера" });
};

/** Перетворює id з адреси на число або повертає помилку 400. */
export function parseId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, "Неправильний id");
  return id;
}

/** Перевіряє id акаунта (uuid), наприклад 3f2b8c1e-... */
export function parseUuid(value: unknown): string {
  if (typeof value !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) {
    throw new HttpError(400, "Неправильний id");
  }
  return value;
}

/** Дані форми, які ще не перевірено. */
export type Body = Record<string, unknown> | undefined;

/** Обов'язкове текстове поле. Форма вже перевіряє це, але запит можна надіслати й без неї. */
export function text(body: Body, field: string, label: string): string {
  const value = body?.[field];
  if (typeof value !== "string" || !value.trim()) throw new HttpError(400, `Заповни поле «${label}»`);
  return value.trim();
}

/** Необов'язкове поле: порожній рядок записуємо в базу як null. */
export function optional(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** Обмежує довжину, щоб у базу не потрапив випадково вставлений величезний текст. */
export function checkLength(body: Body) {
  if (Object.values(body ?? {}).some((value) => typeof value === "string" && value.length > 2000)) {
    throw new HttpError(400, "Текст надто довгий, залиш до 2000 символів");
  }
}

/** Один із дозволених варіантів, наприклад розмір small, medium або large. */
export function choice<T extends string>(body: Body, field: string, label: string, options: T[]): T {
  const value = text(body, field, label);
  const option = options.find((o) => o === value);
  if (!option) throw new HttpError(400, `Перевір поле «${label}»`);
  return option;
}

/** Відповідь «Так» або «Ні». */
export function yesNo(body: Body, field: string, label: string): boolean {
  const value = text(body, field, label);
  if (value !== "true" && value !== "false") throw new HttpError(400, `Перевір поле «${label}»`);
  return value === "true";
}
