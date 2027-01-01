import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { apiGet, apiPost, apiPut, apiPutForm, getSession, saveSession } from "../api/client";
import type { Session, Who } from "../types";

interface Auth extends Who {
  /** true, поки перевіряємо збережений вхід */
  loading: boolean;
  /** Надсилає дані для входу чи реєстрації і запам'ятовує, хто ввійшов */
  signIn: (path: string, data: object) => Promise<void>;
  /** Зберігає зміни з форми «Змінити дані». Форма з фото приходить як FormData */
  updateAccount: (data: object | FormData) => Promise<void>;
  logout: () => void;
}

const guest: Who = { account: null, new_user: null };

const AuthContext = createContext<Auth | null>(null);

/** Тримає акаунт в одному місці, щоб про вхід знали всі сторінки. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [who, setWho] = useState<Who>(guest);
  const [loading, setLoading] = useState(getSession() !== null);

  // Після оновлення сторінки питаємо backend, чий це токен
  useEffect(() => {
    if (!getSession()) return;
    apiGet<Who>("/auth/me")
      .then(setWho)
      .catch(() => setWho(guest))
      .finally(() => setLoading(false));
  }, []);

  async function signIn(path: string, data: object) {
    // Після «Заверши реєстрацію» токени лишаються старі, тому session може не бути
    const { session, ...result } = await apiPost<Who & { session?: Session }>(path, data);
    if (session) saveSession(session);
    setWho(result);
  }

  async function updateAccount(data: object | FormData) {
    // Backend повертає оновлений акаунт, тому нове ім'я одразу видно на всіх сторінках
    setWho(await (data instanceof FormData ? apiPutForm<Who>("/account", data) : apiPut<Who>("/account", data)));
  }

  function logout() {
    saveSession(null);
    setWho(guest);
  }

  return <AuthContext value={{ ...who, loading, signIn, updateAccount, logout }}>{children}</AuthContext>;
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth працює лише всередині AuthProvider");
  return auth;
}
