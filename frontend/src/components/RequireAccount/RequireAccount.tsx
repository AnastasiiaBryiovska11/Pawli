import { Navigate, Outlet, useLocation, useOutletContext } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import type { Account } from "../../types";
import { Message } from "../Message/Message";

/** Пускає в кабінет лише тих, хто ввійшов. Решту відправляє на вхід або завершити реєстрацію. */
export function RequireAccount() {
  const { account, new_user, loading } = useAuth();
  const { key } = useLocation();

  if (loading) return <div className="container-page"><Message>Перевіряємо вхід…</Message></div>;
  if (new_user) return <Navigate to="/register" replace />;
  if (!account) return <Navigate to="/login" replace />;

  // Outlet - це сторінка кабінету. Через context вона отримує акаунт.
  // key новий після кожного переходу: якщо сповіщення веде на вже відкриту сторінку, вона завантажить свіжі дані.
  return <Outlet key={key} context={account} />;
}

/** Акаунт для сторінок кабінету. Тут він точно є, перевіряти на null не треба. */
export const useAccount = () => useOutletContext<Account>();
