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

/** Обов'язкове текстове поле. Форма вже перевіряє це, але запит можна надіслати й без неї. */
export function text(body: Record<string, unknown> | undefined, field: string, label: string): string {
  const value = body?.[field];
  if (typeof value !== "string" || !value.trim()) throw new HttpError(400, `Заповни поле «${label}»`);
  return value.trim();
}
