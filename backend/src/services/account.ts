import type { User } from "@supabase/supabase-js";
import { HttpError } from "../middleware/errors.js";
import type { Account, MatchAnswers, Who } from "../types.js";
import { db, whoIs } from "./auth.js";
import { type Photo, removePhoto, uploadPhoto } from "./photos.js";

/** Дані, які можна змінити в кабінеті. */
export interface AccountData {
  name: string;
  phone: string | null;
  city: string | null;
  // Лише для притулку, ці поля лежать у таблиці shelters
  shelter?: { address: string; description: string };
}

export async function updateAccount(user: User, { shelter, ...account }: AccountData): Promise<Who> {
  const { error } = await db().from("accounts").update(account).eq("id", user.id);
  if (error) throw error;

  if (shelter) {
    const { error } = await db().from("shelters").update(shelter).eq("id", user.id);
    if (error) throw error;
  }
  return whoIs(user);
}

/** Зберігає фото людини чи притулку: файл у сховище, посилання в accounts. Старе фото замінює. */
export async function saveAccountPhoto({ id, photo_url: old }: Account, photo: Photo) {
  const { url, remove } = await uploadPhoto(`accounts/${id}`, photo);
  const { error } = await db().from("accounts").update({ photo_url: url }).eq("id", id);
  if (error) {
    await remove();
    // PGRST204: такого стовпця в таблиці немає
    if (error.code === "PGRST204") {
      throw new HttpError(400, "Фото поки не можна зберегти: у таблиці accounts немає стовпця photo_url");
    }
    throw error;
  }
  if (old) await removePhoto(old);
}

/** Відповіді на питання підбору. null, якщо людина ще його не проходила. */
export async function getAnswers(userId: string): Promise<MatchAnswers | null> {
  const { data, error } = await db()
    .from("match_answers")
    .select(
      "housing, home_time, care_time, activity_level, experience_level, has_children, has_pets, " +
        "preferred_species, preferred_age, special_needs",
    )
    .eq("user_id", userId)
    .maybeSingle<MatchAnswers>();
  if (error) throw error;
  return data;
}

/** Зберігає відповіді. У людини один рядок: перший раз він створюється, далі оновлюється. */
export async function saveAnswers(userId: string, answers: MatchAnswers) {
  const { error } = await db()
    .from("match_answers")
    .upsert({ user_id: userId, ...answers, updated_at: new Date().toISOString() });
  if (error) throw error;
}
