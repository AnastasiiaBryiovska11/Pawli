import type { Application } from "../types.js";
import { ANIMAL_FIELDS } from "./animals.js";
import { db } from "./auth.js";

// Запит разом із назвою статусу, автором і твариною - одним зверненням до бази.
// Після ! стоїть колонка, через яку пов'язані таблиці.
// inner: без тварини запит не потрібен, тож можна фільтрувати за її власником.
const APPLICATION_FIELDS = `
  id, match_percent, meeting_at, owner_comment, created_at,
  status:application_statuses!status_id(id, name),
  cancel_reason:cancel_reasons(name),
  user:accounts!user_id(id, name),
  animal:animals!inner(${ANIMAL_FIELDS})
`;

/** Знаходить запити, у яких колонка column дорівнює id. Найновіші йдуть першими. */
async function listApplications(column: "user_id" | "animal.owner_id", id: string): Promise<Application[]> {
  const { data, error } = await db()
    .from("applications")
    .select(APPLICATION_FIELDS)
    .eq(column, id)
    .order("created_at", { ascending: false })
    // Головне фото тварини йде першим
    .order("is_main", { referencedTable: "animal.photos", ascending: false })
    .overrideTypes<Application[], { merge: false }>();
  if (error) throw error;
  return data;
}

/** Запити, які людина надіслала сама. */
export const listSent = (userId: string) => listApplications("user_id", userId);

/** Запити на тварин цього власника. Чужих запитів він не бачить. */
export const listReceived = (ownerId: string) => listApplications("animal.owner_id", ownerId);
