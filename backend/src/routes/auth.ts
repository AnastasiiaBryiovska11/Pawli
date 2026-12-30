import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { HttpError, text } from "../middleware/errors.js";
import { completeRegistration, login, type Profile, refresh, register } from "../services/auth.js";
import { finishGoogle, startGoogle } from "../services/google.js";

export const authRouter = Router();

/** Пароль не обрізаємо: пробіл на початку чи в кінці теж є його частиною. */
function password(body: Record<string, unknown> | undefined): string {
  const value = body?.password;
  if (typeof value !== "string" || !value) throw new HttpError(400, "Заповни поле «Пароль»");
  return value;
}

/** Дані про людину або притулок. Однакові для звичайної реєстрації і після Google. */
function profile(body: Record<string, unknown> | undefined): Profile {
  const role = body?.role;
  // Роль admin через сайт отримати не можна
  if (role !== "user" && role !== "shelter") throw new HttpError(400, "Обери, хто ти");
  if (role === "user") return { role, name: text(body, "name", "Ім’я") };
  return {
    role,
    name: text(body, "name", "Назва притулку"),
    city: text(body, "city", "Місто"),
    address: text(body, "address", "Адреса"),
    phone: text(body, "phone", "Телефон"),
  };
}

// POST /api/auth/register
authRouter.post("/register", async (req, res) => {
  const data = profile(req.body);
  const email = text(req.body, "email", "Пошта");
  const newPassword = password(req.body);
  if (newPassword.length < 8) throw new HttpError(400, "Пароль має містити щонайменше 8 символів");
  // Supabase приймає пароль до 72 байтів (кирилична літера займає 2)
  if (Buffer.byteLength(newPassword) > 72) throw new HttpError(400, "Пароль надто довгий");

  res.status(201).json(await register(email, newPassword, data));
});

// POST /api/auth/login
authRouter.post("/login", async (req, res) => {
  res.json(await login(text(req.body, "email", "Пошта"), password(req.body)));
});

// POST /api/auth/google - адреса сторінки Google, куди перейде браузер
authRouter.post("/google", async (_req, res) => {
  res.json(await startGoogle());
});

// POST /api/auth/google/finish - людина повернулася від Google з одноразовим кодом
authRouter.post("/google/finish", async (req, res) => {
  res.json(await finishGoogle(text(req.body, "code", "code"), text(req.body, "verifier", "verifier")));
});

// POST /api/auth/complete - «Заверши реєстрацію» після першого входу через Google
authRouter.post("/complete", requireAuth, async (req, res) => {
  res.status(201).json(await completeRegistration(res.locals.user, profile(req.body)));
});

// POST /api/auth/refresh
authRouter.post("/refresh", async (req, res) => {
  res.json(await refresh(text(req.body, "refresh_token", "refresh_token")));
});

// GET /api/auth/me
authRouter.get("/me", requireAuth, (_req, res) => {
  res.json(res.locals.who);
});
