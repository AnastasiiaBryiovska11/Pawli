import { supabase } from "../config/supabase.js";
import { animals as demoAnimals, shelters as demoShelters } from "../data/demo.js";
import type { AnimalStatus, Shelter, ShelterListItem } from "../types.js";

// Назва, місто й телефон лежать в accounts, адреса й опис у shelters
const SHELTER_FIELDS = "id, address, description, account:accounts(name, city, phone)";
// Для списку ще й тварини притулку, щоб показати, кого він віддає
const LIST_FIELDS =
  "id, address, description, account:accounts(name, city, phone, animals!owner_id(species_code, status))";

type OwnAnimal = { species_code: string; status: AnimalStatus };

interface ShelterRow {
  id: string;
  address: string;
  description: string;
  account: { name: string; city: string; phone: string };
}

interface ShelterListRow extends ShelterRow {
  account: ShelterRow["account"] & { animals: OwnAnimal[] };
}

/** Типи тварин, які зараз чекають на дім, без повторів. */
const availableSpecies = (animals: OwnAnimal[]) => [
  ...new Set(animals.filter((a) => a.status === "available").map((a) => a.species_code)),
];

/** Складає дані з двох таблиць в один об'єкт. */
const toShelter = ({ account, ...shelter }: ShelterRow): Shelter => ({ ...shelter, ...account });

/** Фото з Google лежить в auth.users, а не в accounts. Якщо його не вдалося взяти, список однаково покажемо. */
async function getAvatar(id: string): Promise<string | null> {
  const { data } = await supabase!.auth.admin.getUserById(id);
  return data.user?.user_metadata.avatar_url ?? null;
}

/** Показуємо притулки зі статусом approved. Його отримує кожен новий притулок. */
export async function listShelters(): Promise<ShelterListItem[]> {
  if (!supabase) {
    return demoShelters.map((shelter) => ({
      ...shelter,
      avatar_url: null,
      species: availableSpecies(
        demoAnimals
          .filter((a) => a.owner.id === shelter.id)
          .map((a) => ({ species_code: a.species.code, status: a.status })),
      ),
    }));
  }
  const { data, error } = await supabase
    .from("shelters")
    .select(LIST_FIELDS)
    .eq("status", "approved")
    .overrideTypes<ShelterListRow[], { merge: false }>();
  if (error) throw error;
  const shelters = await Promise.all(
    data.map(async ({ account: { animals, ...account }, ...shelter }) => ({
      ...toShelter({ ...shelter, account }),
      avatar_url: await getAvatar(shelter.id),
      species: availableSpecies(animals),
    })),
  );
  return shelters.sort((a, b) => a.name.localeCompare(b.name, "uk"));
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
