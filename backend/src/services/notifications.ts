import type { Notification, NotificationType } from "../types.js";
import { db } from "./auth.js";

/** Нове сповіщення: кому, про який запит і що сталося. */
interface NewNotification {
  account_id: string;
  application_id: number;
  type: NotificationType;
  // Лише для status_changed: який статус поставили
  status_id?: number;
}

// Скільки останніх сповіщень показує дзвіночок
const LIMIT = 30;

/**
 * Записує сповіщення в базу. Викликаємо після того, як сама дія вже збереглася.
 * Помилку лише пишемо в термінал: через сповіщення запит чи звіт не має зламатися.
 */
export async function notify(notifications: NewNotification[]) {
  const { error } = await db().from("notifications").insert(notifications);
  if (error) console.error("Сповіщення не записалося:", error.message);
}

/** Останні сповіщення акаунта, найновіші йдуть першими. */
export async function listNotifications(accountId: string): Promise<Notification[]> {
  const { data, error } = await db()
    .from("notifications")
    .select(`
      id, type, is_read, created_at,
      status:application_statuses(name),
      application:applications(id, user:accounts!user_id(name), animal:animals(name))
    `)
    .eq("account_id", accountId)
    .order("id", { ascending: false })
    .limit(LIMIT)
    .overrideTypes<Notification[], { merge: false }>();
  // PGRST205: таблиці notifications у базі ще немає. Сайт працює далі, просто сповіщень немає
  if (error?.code === "PGRST205") return [];
  if (error) throw error;
  return data;
}

/** Позначає прочитаним одне сповіщення, а без id усі. Чужі не зачепить, бо шукає лише серед своїх. */
export async function markRead(accountId: string, id?: number) {
  let query = db().from("notifications").update({ is_read: true }).eq("account_id", accountId).eq("is_read", false);
  if (id) query = query.eq("id", id);
  const { error } = await query;
  if (error) throw error;
}
