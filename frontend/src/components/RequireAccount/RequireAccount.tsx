import { Navigate, Outlet, useLocation, useOutletContext } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import type { Account, Role } from "../../types";
import { Message } from "../Message/Message";

/**
 * Пускає в кабінет лише тих, хто ввійшов. Решту відправляє на вхід або завершити реєстрацію.
 * Якщо вказано role, пускає лише акаунти з цією роллю. Самі дані захищає backend, він теж перевіряє роль.
 */
export function RequireAccount({ role }: { role?: Role }) {
  const { account, new_user, loading } = useAuth();
  const { key } = useLocation();

  if (loading) return <div className="container-page"><Message>Перевіряємо вхід…</Message></div>;
  if (new_user) return <Navigate to="/register" replace />;
  if (!account) return <Navigate to="/login" replace />;
  if (role && account.role !== role) return <Navigate to="/account" replace />;

  // Outlet - це сторінка кабінету. Через context вона отримує акаунт.
  // key новий після кожного переходу: якщо сповіщення веде на вже відкриту сторінку, вона завантажить свіжі дані.
  return <Outlet key={key} context={account} />;
}

/** Акаунт для сторінок кабінету. Тут він точно є, перевіряти на null не треба. */
export const useAccount = () => useOutletContext<Account>();
