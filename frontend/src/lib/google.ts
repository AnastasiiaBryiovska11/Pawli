import { apiPost } from "../api/client";

const VERIFIER_KEY = "pawli-google";

/** Переходить на сторінку Google. Секрет для цього входу чекає в браузері на повернення. */
export async function startGoogle() {
  const { url, verifier } = await apiPost<{ url: string; verifier: string }>("/auth/google", {});
  sessionStorage.setItem(VERIFIER_KEY, verifier);
  window.location.assign(url);
}

/** Забирає секрет після повернення. Він одноразовий, тому одразу видаляємо. */
export function takeVerifier(): string | null {
  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  sessionStorage.removeItem(VERIFIER_KEY);
  return verifier;
}
