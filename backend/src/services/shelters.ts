import { supabase } from "../config/supabase.js";
import { animals as demoAnimals, shelters as demoShelters } from "../data/demo.js";
import type { AnimalStatus, Shelter, ShelterListItem } from "../types.js";
import { getGooglePhoto } from "./photos.js";

// Назва, місто, телефон і фото лежать в accounts, адреса й опис у shelters
const SHELTER_FIELDS = "id, address, description, account:accounts(*)";
// Для списку ще й тварини притулку, щоб показати, кого він віддає
const LIST_FIELDS =
  "id, address, description, account:accounts(*, animals!owner_id(species_code, status))";

type OwnAnimal = { species_code: string; status: AnimalStatus };

interface ShelterRow {
  id: string;
  address: string;
  description: string;
  // photo_url немає, поки стовпець не додано в базу
  account: { name: string; city: string; phone: string; photo_url?: string | null };
}

interface ShelterListRow extends ShelterRow {
  account: ShelterRow["account"] & { animals: OwnAnimal[] };
}

/** Типи тварин, які зараз чекають на дім, без повторів. */
const availableSpecies = (animals: OwnAnimal[]) => [
  ...new Set(animals.filter((a) => a.status === "available").map((a) => a.species_code)),
];

/** Складає дані з двох таблиць в один об'єкт. */
const toShelter = ({ id, address, description, account }: ShelterRow, googlePhoto: string | null = null): Shelter => ({
  id,
  name: account.name,
  city: account.city,
  phone: account.phone,
  address,
  description,
  // Своє фото важливіше за фото з Google
  avatar_url: account.photo_url ?? googlePhoto,
});

/**
 * id притулків, які адмін ще не затвердив або заблокував. Їхніх тварин на сайті теж не показуємо.
 */
export async function listClosedShelterIds(): Promise<string[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("shelters")
    .select("id")
    .neq("status", "approved")
    .overrideTypes<{ id: string }[], { merge: false }>();
  if (error) throw error;
  return data.map(({ id }) => id);
}

/** Показуємо лише притулки зі статусом approved, його ставить адмін. */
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
    data.map(async (row) => ({
      // Google питаємо лише тоді, коли свого фото немає
      ...toShelter(row, row.account.photo_url ? null : await getGooglePhoto(row.id)),
      species: availableSpecies(row.account.animals),
    })),
  );
  return shelters.sort((a, b) => a.name.localeCompare(b.name, "uk"));
}

export async function getShelter(id: string): Promise<Shelter | null> {
  if (!supabase) {
    const shelter = demoShelters.find((s) => s.id === id);
    return shelter ? { ...shelter, avatar_url: null } : null;
  }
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
  return { ...toShelter(data, auth.user.user_metadata.avatar_url), email: auth.user.email };
}
