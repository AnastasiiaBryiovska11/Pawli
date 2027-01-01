import { Router } from "express";
import { requireAccount, requireAdmin, requireAuth } from "../middleware/auth.js";
import { choice, HttpError, parseId, parseUuid } from "../middleware/errors.js";
import { getStats, listAllAnimals, listAllShelters, setAnimalHidden, setShelterStatus } from "../services/admin.js";

// Кабінет адміна. Роль перевіряємо тут, один раз для всіх адрес нижче:
// навіть якщо хтось знає адресу, без ролі admin він отримає помилку 403.
export const adminRouter = Router();
adminRouter.use(requireAuth, requireAccount, requireAdmin);

// GET /api/admin/stats - числа для вкладки «Огляд»
adminRouter.get("/stats", async (_req, res) => {
  res.json(await getStats());
});

// GET /api/admin/shelters - усі притулки, також ті, що чекають або заблоковані
adminRouter.get("/shelters", async (_req, res) => {
  res.json(await listAllShelters());
});

// PUT /api/admin/shelters/<id> - затвердити (approved) або відхилити чи заблокувати (rejected)
adminRouter.put("/shelters/:id", async (req, res) => {
  const status = choice(req.body, "status", "Статус", ["approved", "rejected"]);
  res.json(await setShelterStatus(parseUuid(req.params.id), status));
});

// GET /api/admin/animals - усі тварини, також приховані
adminRouter.get("/animals", async (_req, res) => {
  res.json(await listAllAnimals());
});

// PUT /api/admin/animals/5 - приховати (hidden: true) або знову показати (hidden: false)
adminRouter.put("/animals/:id", async (req, res) => {
  const hidden = req.body?.hidden;
  if (typeof hidden !== "boolean") throw new HttpError(400, "Вкажи, приховати тварину чи показати");
  res.json(await setAnimalHidden(parseId(req.params.id), hidden));
});
