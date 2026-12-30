import type { User } from "@supabase/supabase-js";
import type { MatchAnswers, Who } from "../types.js";
import { db, whoIs } from "./auth.js";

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
