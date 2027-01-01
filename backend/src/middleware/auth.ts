import type { Request, RequestHandler } from "express";
import { supabase } from "../config/supabase.js";
import { getUserByToken } from "../services/auth.js";
import { HttpError } from "./errors.js";

const readToken = (req: Request) => req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];

/**
 * Пускає далі лише тих, хто ввійшов. У res.locals кладе:
 * user - користувач Supabase, who - його акаунт із роллю.
 * who.account дорівнює null, поки людина не завершила реєстрацію після Google.
 */
export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = readToken(req);
  if (!token) throw new HttpError(401, "Спершу увійди");
  Object.assign(res.locals, await getUserByToken(token));
  next();
};

/** Пускає всіх, але якщо людина ввійшла, теж кладе user і who. Для сторінок, відкритих і гостям. */
export const optionalAuth: RequestHandler = async (req, res, next) => {
  const token = readToken(req);
  // На демо-даних входу немає, тому токен ігноруємо
  if (supabase && token) Object.assign(res.locals, await getUserByToken(token));
  next();
};

/** Ставимо після requireAuth там, де потрібна завершена реєстрація. Кладе акаунт у res.locals.account. */
export const requireAccount: RequestHandler = (_req, res, next) => {
  const { account } = res.locals.who;
  if (!account) throw new HttpError(403, "Спершу заверши реєстрацію");
  res.locals.account = account;
  next();
};

/** Ставимо після requireAccount. Роль щоразу береться з бази, тому підробити її в браузері не можна. */
export const requireAdmin: RequestHandler = (_req, res, next) => {
  if (res.locals.account.role !== "admin") throw new HttpError(403, "Ця сторінка лише для адміністратора");
  next();
};
