import { Navigate, Outlet, useOutletContext } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import type { Account } from "../../types";
import { Message } from "../Message/Message";

/** Пускає в кабінет лише тих, хто ввійшов. Решту відправляє на вхід або завершити реєстрацію. */
export function RequireAccount() {
  const { account, new_user, loading } = useAuth();

  if (loading) return <div className="container-page"><Message>Перевіряємо вхід…</Message></div>;
  if (new_user) return <Navigate to="/register" replace />;
  if (!account) return <Navigate to="/login" replace />;

  // Outlet - це сторінка кабінету. Через context вона отримує акаунт.
  return <Outlet context={account} />;
}

/** Акаунт для сторінок кабінету. Тут він точно є, перевіряти на null не треба. */
export const useAccount = () => useOutletContext<Account>();
