import { supabase } from "../config/supabase.js";
import type { PublicUser } from "../types.js";
import { getGooglePhoto } from "./photos.js";

/** Повертаємо лише те, що можна показати всім: без телефону й пошти. Демо-тварин віддають тільки притулки, тож людей там немає. */
export async function getUser(id: string): Promise<PublicUser | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("accounts")
    .select("*")
    .eq("id", id)
    .eq("role", "user")
    .maybeSingle<{ id: string; name: string; city: string | null; photo_url?: string | null }>();
  if (error) throw error;
  if (!data) return null;
  // Своє фото важливіше за фото з Google
  return { id: data.id, name: data.name, city: data.city, avatar_url: data.photo_url ?? (await getGooglePhoto(id)) };
}
