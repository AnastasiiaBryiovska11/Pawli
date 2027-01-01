import { Router } from "express";
import { animalData, photoChanges, readAnimalPhotos, readPhoto } from "../middleware/animalForm.js";
import { applicationDecision } from "../middleware/applicationForm.js";
import { requireAccount, requireAuth } from "../middleware/auth.js";
import { checkLength, HttpError, optional, parseId, text } from "../middleware/errors.js";
import { matchAnswers } from "../middleware/matchForm.js";
import { newReport } from "../middleware/reportForm.js";
import { type AccountData, getAnswers, saveAccountPhoto, saveAnswers, updateAccount } from "../services/account.js";
import { createAnimal, getOwnAnimal, listOwnAnimals, updateAnimal } from "../services/animals.js";
import { decide, getReceived, getSent, listReceived, listSent } from "../services/applications.js";
import { listNotifications, markRead } from "../services/notifications.js";
import { createReport } from "../services/reports.js";
import type { Account } from "../types.js";

// Особистий кабінет. Чиї дані показати, визначаємо за токеном, а не за адресою,
// тому чужий кабінет відкрити не можна.
export const accountRouter = Router();
accountRouter.use(requireAuth, requireAccount);

function accountData(body: Record<string, unknown> | undefined, role: Account["role"]): AccountData {
  checkLength(body);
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

// PUT /api/account - «Змінити дані». Без нового фото лишається старе.
accountRouter.put("/", readPhoto, async (req, res) => {
  const { user, account } = res.locals;
  const data = accountData(req.body, account.role);
  if (req.file) await saveAccountPhoto(account, req.file);
  res.json(await updateAccount(user, data));
});

// GET /api/account/applications - запити, які надіслала ця людина
accountRouter.get("/applications", async (_req, res) => {
  res.json(await listSent(res.locals.account.id));
});

// GET /api/account/applications/5 - один свій запит із твариною і звітами
accountRouter.get("/applications/:id", async (req, res) => {
  res.json(await getSent(res.locals.account.id, parseId(req.params.id)));
});

// POST /api/account/applications/5/reports - звіт про адаптацію. Фото необов'язкове
accountRouter.post("/applications/:id/reports", readPhoto, async (req, res) => {
  const userId = res.locals.account.id;
  const id = parseId(req.params.id);
  await createReport(userId, id, newReport(req.body), req.file);
  res.status(201).json(await getSent(userId, id));
});

// GET /api/account/requests - запити, які надіслали на її тварин
accountRouter.get("/requests", async (_req, res) => {
  res.json(await listReceived(res.locals.account.id));
});

// GET /api/account/requests/5 - один запит із контактами людини та її відповідями
accountRouter.get("/requests/:id", async (req, res) => {
  res.json(await getReceived(res.locals.account.id, parseId(req.params.id)));
});

// PUT /api/account/requests/5 - рішення власника: статус, час знайомства, коментар
accountRouter.put("/requests/:id", async (req, res) => {
  const ownerId = res.locals.account.id;
  const id = parseId(req.params.id);
  await decide(ownerId, id, applicationDecision(req.body));
  res.json(await getReceived(ownerId, id));
});

// GET /api/account/animals - тварини, яких вона виставила
accountRouter.get("/animals", async (_req, res) => {
  res.json(await listOwnAnimals(res.locals.account.id));
});

// POST /api/account/animals - «Додати тварину». Власника беремо з токена, а не з форми,
// тому записати тварину на чужий акаунт не можна.
accountRouter.post("/animals", readAnimalPhotos, async (req, res) => {
  res.status(201).json(await createAnimal(res.locals.account.id, animalData(req.body), photoChanges(req)));
});

// GET /api/account/animals/5 - одна своя тварина для форми редагування
accountRouter.get("/animals/:id", async (req, res) => {
  res.json(await getOwnAnimal(res.locals.account.id, parseId(req.params.id)));
});

// PUT /api/account/animals/5 - «Редагувати тварину». Без нового головного фото лишається старе.
accountRouter.put("/animals/:id", readAnimalPhotos, async (req, res) => {
  const ownerId = res.locals.account.id;
  const id = parseId(req.params.id);
  await updateAnimal(ownerId, id, animalData(req.body), photoChanges(req));
  res.json(await getOwnAnimal(ownerId, id));
});

// GET /api/account/notifications - останні сповіщення для дзвіночка
accountRouter.get("/notifications", async (_req, res) => {
  res.json(await listNotifications(res.locals.account.id));
});

// PUT /api/account/notifications/read - позначити прочитаними всі
accountRouter.put("/notifications/read", async (_req, res) => {
  const { id } = res.locals.account;
  await markRead(id);
  res.json(await listNotifications(id));
});

// PUT /api/account/notifications/5/read - позначити прочитаним одне
accountRouter.put("/notifications/:id/read", async (req, res) => {
  const { id } = res.locals.account;
  await markRead(id, parseId(req.params.id));
  res.json(await listNotifications(id));
});

// GET /api/account/answers - відповіді для підбору або null
accountRouter.get("/answers", async (_req, res) => {
  res.json(await getAnswers(res.locals.account.id));
});

// PUT /api/account/answers - зберегти відповіді на питання підбору
accountRouter.put("/answers", async (req, res) => {
  const { account } = res.locals;
  if (account.role !== "user") throw new HttpError(403, "Підбір працює лише для людей, які шукають тварину");
  const answers = matchAnswers(req.body);
  await saveAnswers(account.id, answers);
  res.json(answers);
});
