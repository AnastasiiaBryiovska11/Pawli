import type { RequestHandler } from "express";
import { getUserByToken } from "../services/auth.js";
import { HttpError } from "./errors.js";

/**
 * Пускає далі лише тих, хто ввійшов. У res.locals кладе:
 * user - користувач Supabase, who - його акаунт із роллю.
 * who.account дорівнює null, поки людина не завершила реєстрацію після Google.
 */
export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw new HttpError(401, "Спершу увійди");
  Object.assign(res.locals, await getUserByToken(token));
  next();
};

/** Ставимо після requireAuth там, де потрібна завершена реєстрація. Кладе акаунт у res.locals.account. */
export const requireAccount: RequestHandler = (_req, res, next) => {
  const { account } = res.locals.who;
  if (!account) throw new HttpError(403, "Спершу заверши реєстрацію");
  res.locals.account = account;
  next();
};
