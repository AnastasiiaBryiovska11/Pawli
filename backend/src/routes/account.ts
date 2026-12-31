import { Router } from "express";
import { requireAccount, requireAuth } from "../middleware/auth.js";
import { HttpError, text } from "../middleware/errors.js";
import { type AccountData, getAnswers, updateAccount } from "../services/account.js";
import { listOwnAnimals } from "../services/animals.js";
import { listReceived, listSent } from "../services/applications.js";
import type { Account } from "../types.js";

// Особистий кабінет. Чиї дані показати, визначаємо за токеном, а не за адресою,
// тому чужий кабінет відкрити не можна.
export const accountRouter = Router();
accountRouter.use(requireAuth, requireAccount);

/** Необов'язкове поле: порожній рядок записуємо в базу як null. */
function optional(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function accountData(body: Record<string, unknown> | undefined, role: Account["role"]): AccountData {
  // Довжину обмежуємо, щоб у базу не потрапив випадково вставлений величезний текст
  if (Object.values(body ?? {}).some((value) => typeof value === "string" && value.length > 2000)) {
    throw new HttpError(400, "Текст надто довгий, залиш до 2000 символів");
  }
  if (role !== "shelter") {
    return { name: text(body, "name", "Ім’я"), phone: optional(body?.phone), city: optional(body?.city) };
  }
  return {
    name: text(body, "name", "Назва притулку"),
    phone: text(body, "phone", "Телефон"),
    city: text(body, "city", "Місто"),
    shelter: { address: text(body, "address", "Адреса"), description: optional(body?.description) ?? "" },
  };
}

// PUT /api/account - «Змінити дані»
accountRouter.put("/", async (req, res) => {
  const { user, account } = res.locals;
  res.json(await updateAccount(user, accountData(req.body, account.role)));
});

// GET /api/account/applications - запити, які надіслала ця людина
accountRouter.get("/applications", async (_req, res) => {
  res.json(await listSent(res.locals.account.id));
});

// GET /api/account/requests - запити, які надіслали на її тварин
accountRouter.get("/requests", async (_req, res) => {
  res.json(await listReceived(res.locals.account.id));
});

// GET /api/account/animals - тварини, яких вона виставила
accountRouter.get("/animals", async (_req, res) => {
  res.json(await listOwnAnimals(res.locals.account.id));
});

// GET /api/account/answers - відповіді для підбору або null
accountRouter.get("/answers", async (_req, res) => {
  res.json(await getAnswers(res.locals.account.id));
});
