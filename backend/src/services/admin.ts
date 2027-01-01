import { HttpError } from "../middleware/errors.js";
import type { AdminAnimal, AdminShelter, AdminStats, AnimalStatus, ShelterStatus } from "../types.js";
import { ANIMAL_FIELDS } from "./animals.js";
import { getAnimalStatus, STATUS } from "./applications.js";
import { db } from "./auth.js";

// Тут лише те, що потрібно адміну. Мотивацію із запитів і відповіді підбору він не бачить:
// це особисті дані, і рішення щодо запиту приймає власник тварини.

type CountResult = { count: number | null; error: unknown };

/** Чекає на запит, який рахує рядки, і повертає число. */
async function countRows(query: PromiseLike<CountResult>): Promise<number> {
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

/** Числа для вкладки «Огляд». Самі рядки не завантажуємо: рахує їх база. */
export async function getStats(): Promise<AdminStats> {
  // head: true означає «без даних, лише кількість»
  const count = (table: string) => db().from(table).select("*", { count: "exact", head: true });

  const [users, shelters, pending_shelters, animals, applications, adopted] = await Promise.all([
    countRows(count("accounts").eq("role", "user")),
    countRows(count("shelters")),
    countRows(count("shelters").eq("status", "pending")),
    countRows(count("animals")),
    countRows(count("applications")),
    countRows(count("applications").eq("status_id", STATUS.adopted)),
  ]);
  return { users, shelters, pending_shelters, animals, applications, adopted };
}

interface ShelterRow {
  id: string;
  address: string;
  status: ShelterStatus;
  // photo_url немає, поки стовпець не додано в базу
  account: {
    name: string;
    city: string;
    phone: string;
    created_at: string;
    photo_url?: string | null;
    animals: { id: number }[];
  };
}

// Спершу ті, хто чекає на рішення адміна
const SHELTER_ORDER: ShelterStatus[] = ["pending", "approved", "rejected"];

/** Усі притулки з будь-яким статусом. У межах одного статусу новіші йдуть першими. */
export async function listAllShelters(): Promise<AdminShelter[]> {
  const { data, error } = await db()
    .from("shelters")
    .select("id, address, status, account:accounts(*, animals!owner_id(id))")
    .overrideTypes<ShelterRow[], { merge: false }>();
  if (error) throw error;

  const shelters = await Promise.all(
    data.map(async ({ id, address, status, account }) => {
      // Пошта і фото з Google лежать в auth.users
      const { data: auth } = await db().auth.admin.getUserById(id);
      return {
        id,
        address,
        status,
        name: account.name,
        city: account.city,
        phone: account.phone,
        created_at: account.created_at,
        email: auth.user?.email ?? null,
        avatar_url: account.photo_url ?? auth.user?.user_metadata.avatar_url ?? null,
        animals_count: account.animals.length,
      };
    }),
  );
  return shelters.sort(
    (a, b) =>
      SHELTER_ORDER.indexOf(a.status) - SHELTER_ORDER.indexOf(b.status) || b.created_at.localeCompare(a.created_at),
  );
}

/** Затверджує притулок (approved) або відхиляє чи блокує його (rejected). */
export async function setShelterStatus(id: string, status: ShelterStatus) {
  const { data, error } = await db().from("shelters").update({ status }).eq("id", id).select("id, status");
  if (error) throw error;
  if (data.length === 0) throw new HttpError(404, "Притулок не знайдено");
  return data[0];
}

/** Усі тварини сайту з будь-яким статусом, новіші йдуть першими. */
export async function listAllAnimals(): Promise<AdminAnimal[]> {
  const { data, error } = await db()
    .from("animals")
    .select(ANIMAL_FIELDS)
    .order("id", { ascending: false })
    .order("is_main", { referencedTable: "photos", ascending: false })
    .overrideTypes<AdminAnimal[], { merge: false }>();
  if (error) throw error;
  return data;
}

/** Ховає тварину з сайту або повертає її. Статус після повернення залежить від запитів на неї. */
export async function setAnimalHidden(id: number, hidden: boolean) {
  const status: AnimalStatus = hidden ? "hidden" : await getAnimalStatus(id);
  const { data, error } = await db().from("animals").update({ status }).eq("id", id).select("id, status");
  if (error) throw error;
  if (data.length === 0) throw new HttpError(404, "Тварину не знайдено");
  return data[0];
}
