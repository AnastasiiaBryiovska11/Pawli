import { supabase } from "../config/supabase.js";
import { shelters as demoShelters } from "../data/demo.js";
import type { Shelter } from "../types.js";

// Назва, місто й телефон лежать в accounts, адреса й опис у shelters
const SHELTER_FIELDS = "id, address, description, account:accounts(name, city, phone)";

interface ShelterRow {
  id: string;
  address: string;
  description: string;
  account: { name: string; city: string; phone: string };
}

/** Складає дані з двох таблиць в один об'єкт. */
const toShelter = ({ account, ...shelter }: ShelterRow): Shelter => ({ ...shelter, ...account });

/** Показуємо притулки зі статусом approved. Його отримує кожен новий притулок. */
export async function listShelters(): Promise<Shelter[]> {
  if (!supabase) return demoShelters;
  const { data, error } = await supabase
    .from("shelters")
    .select(SHELTER_FIELDS)
    .eq("status", "approved")
    .overrideTypes<ShelterRow[], { merge: false }>();
  if (error) throw error;
  return data.map(toShelter).sort((a, b) => a.name.localeCompare(b.name, "uk"));
}

export async function getShelter(id: string): Promise<Shelter | null> {
  if (!supabase) return demoShelters.find((s) => s.id === id) ?? null;
  const { data, error } = await supabase
    .from("shelters")
    .select(SHELTER_FIELDS)
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle<ShelterRow>();
  if (error) throw error;
  if (!data) return null;

  const { data: auth, error: authError } = await supabase.auth.admin.getUserById(id);
  if (authError) throw authError;
  return { ...toShelter(data), email: auth.user.email };
}
