import type { Session } from "../types";

// Адреса backend: на Netlify її задає змінна, на своєму комп'ютері це порт 3000
const BASE_URL = process.env.REACT_APP_API_URL ?? "http://localhost:3000";
const SESSION_KEY = "pawli-session";

// Токени зберігаємо в браузері, щоб після оновлення сторінки не входити знову.
// Пароля тут немає, він лише один раз іде на backend.
export function getSession(): Session | null {
  const saved = localStorage.getItem(SESSION_KEY);
  return saved ? JSON.parse(saved) : null;
}

export function saveSession(session: Session | null) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}

function send(path: string, init: RequestInit): Promise<Response> {
  const headers = new Headers(init.headers);
  const session = getSession();
  // Так backend дізнається, хто робить запит
  if (session) headers.set("Authorization", `Bearer ${session.access_token}`);
  return fetch(`${BASE_URL}/api${path}`, { ...init, headers });
}

let refreshing: Promise<boolean> | null = null;

/** Міняє застарілий токен на новий. Кілька запитів одразу чекають на одну й ту саму заміну. */
function refreshSession(): Promise<boolean> {
  refreshing ??= requestNewSession().finally(() => (refreshing = null));
  return refreshing;
}

async function requestNewSession(): Promise<boolean> {
  const response = await fetch(`${BASE_URL}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: getSession()?.refresh_token }),
  });
  if (response.ok) saveSession(await response.json());
  else if (response.status === 401) saveSession(null);
  return response.ok;
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  let response = await send(path, init);
  // 401 при збереженій сесії означає, що минула година і токен застарів
  if (response.status === 401 && getSession()) {
    // Якщо замінити токен не вдалося, сесію стерто і запит піде як від гостя: каталог однаково відкриється
    await refreshSession();
    response = await send(path, init);
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.error ?? "Сервер не відповідає. Перевір, чи запущено backend.");
  }
  return body as T;
}

/** Запит до backend: apiGet<Animal[]>("/animals") */
export const apiGet = <T>(path: string, signal?: AbortSignal) => request<T>(path, { signal });

function sendJson<T>(method: "POST" | "PUT", path: string, data: unknown) {
  return request<T>(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

/** Надсилає дані на backend: apiPost<Account>("/auth/login", { email, password }) */
export const apiPost = <T>(path: string, data: unknown) => sendJson<T>("POST", path, data);

/** Надсилає форму разом із файлом. Content-Type браузер ставить сам. */
export const apiPostForm = <T>(path: string, form: FormData) => request<T>(path, { method: "POST", body: form });

/** Те саме для даних, які вже є. */
export const apiPutForm = <T>(path: string, form: FormData) => request<T>(path, { method: "PUT", body: form });

/** Замінює дані, які вже є: apiPut<Who>("/account", { name, phone, city }) */
export const apiPut = <T>(path: string, data: unknown) => sendJson<T>("PUT", path, data);
