// Вхід через Google (OAuth 2.0 з PKCE):
// 1. startGoogle: браузер отримує адресу й переходить на сторінку Google.
// 2. Google повертає людину в Supabase, а Supabase на нашу сторінку /auth/callback з кодом.
// 3. finishGoogle: backend міняє цей код на токени.
import { createHash, randomBytes } from "node:crypto";
import type { User } from "@supabase/supabase-js";
import { HttpError } from "../middleware/errors.js";
import { db, type SignInResult, whoIs } from "./auth.js";

/** Запит до Supabase Auth. */
function authFetch(path: string, init: RequestInit = {}) {
  db(); // перевіряє, що ключі задано
  return fetch(new URL(`/auth/v1${path}`, process.env.SUPABASE_URL), {
    ...init,
    headers: { apikey: process.env.SUPABASE_SECRET_KEY!, "Content-Type": "application/json" },
  });
}

export async function startGoogle(): Promise<{ url: string; verifier: string }> {
  const settings = await authFetch("/settings").then((response) => response.json());
  if (!settings.external?.google) throw new HttpError(503, "Вхід через Google ще не ввімкнено в Supabase");

  // verifier - випадковий секрет, який лишається в браузері. У посиланні йде тільки його хеш,
  // тому код без цього секрету нікому не допоможе ввійти.
  const verifier = randomBytes(32).toString("base64url");
  const query = new URLSearchParams({
    provider: "google",
    redirect_to: new URL("/auth/callback", process.env.FRONTEND_URL ?? "http://localhost:5173").href,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "s256",
  });
  return { url: new URL(`/auth/v1/authorize?${query}`, process.env.SUPABASE_URL).href, verifier };
}

export async function finishGoogle(code: string, verifier: string): Promise<SignInResult> {
  const response = await authFetch("/token?grant_type=pkce", {
    method: "POST",
    body: JSON.stringify({ auth_code: code, code_verifier: verifier }),
  });
  if (response.status >= 500) throw new Error(`Supabase Auth: ${response.status}`);
  if (!response.ok) throw new HttpError(400, "Не вдалося ввійти через Google. Спробуй ще раз");

  const data = (await response.json()) as { access_token: string; refresh_token: string; user: User };
  return {
    session: { access_token: data.access_token, refresh_token: data.refresh_token },
    ...(await whoIs(data.user)),
  };
}
