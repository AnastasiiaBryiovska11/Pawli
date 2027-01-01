import { supabase } from "../config/supabase.js";
import { animals as demoAnimals } from "../data/demo.js";
import { HttpError } from "../middleware/errors.js";
import type { Animal, AnimalFilters, NewAnimal } from "../types.js";
import { db } from "./auth.js";
import { checkPhotoCount, type PhotoChanges, savePhotos } from "./photos.js";
import { listClosedShelterIds } from "./shelters.js";

// Тварина разом із типом, власником і фото - одним запитом.
// owner_id вказує, через яку колонку animals пов'язана з accounts, а inner дає відбирати тварин за містом власника.
export const ANIMAL_FIELDS =
  "*, species(code, name), owner:accounts!owner_id!inner(id, name, city, role), photos:animal_photos(id, url)";

/** Список id для умови «власник не з цього списку» в запиті Supabase: "(id1,id2)" */
const closedOwners = async () => `(${(await listClosedShelterIds()).join(",")})`;

export async function listAnimals(filters: AnimalFilters): Promise<Animal[]> {
  const search = filters.search?.toLowerCase();

  if (!supabase) {
    return demoAnimals.filter(
      (a) =>
        a.status === "available" &&
        (!filters.species || filters.species.includes(a.species.code)) &&
        (!filters.shelter || a.owner.id === filters.shelter) &&
        (!filters.sex || filters.sex.includes(a.sex)) &&
        (!filters.city || a.owner.city === filters.city) &&
        (!filters.children || a.good_with_children === true) &&
        (!search || `${a.name} ${a.breed ?? ""}`.toLowerCase().includes(search)),
    );
  }

  let query = supabase
    .from("animals")
    .select(ANIMAL_FIELDS)
    .eq("status", "available")
    .not("owner_id", "in", await closedOwners());
  if (filters.species) query = query.in("species_code", filters.species);
  if (filters.shelter) query = query.eq("owner_id", filters.shelter);
  if (filters.sex) query = query.in("sex", filters.sex);
  if (filters.city) query = query.eq("owner.city", filters.city);
  if (filters.children) query = query.eq("good_with_children", true);
  if (search) {
    // Прибираємо символи, які мають особливе значення в запиті Supabase
    const text = search.replace(/[,()%*\\"]/g, " ").trim();
    query = query.or(`name.ilike.%${text}%,breed.ilike.%${text}%`);
  }

  const { data, error } = await query
    .order("id")
    // Головне фото йде першим
    .order("is_main", { referencedTable: "photos", ascending: false })
    .overrideTypes<Animal[], { merge: false }>();
  if (error) throw error;
  return data;
}

/** Міста, у яких зараз є тварини, без повторів і за абеткою. Для фільтра в каталозі. */
export async function listCities(): Promise<string[]> {
  let owners = demoAnimals.map((a) => a.owner);
  if (supabase) {
    const { data, error } = await supabase
      .from("animals")
      .select("owner:accounts!owner_id(city)")
      .eq("status", "available")
      .not("owner_id", "in", await closedOwners())
      .overrideTypes<Pick<Animal, "owner">[], { merge: false }>();
    if (error) throw error;
    owners = data.map((a) => a.owner);
  }
  // Людина може не вказати місто, такі рядки пропускаємо
  const cities = owners.map((owner) => owner.city).filter((city) => city !== null && city !== "");
  return [...new Set(cities as string[])].sort((a, b) => a.localeCompare(b, "uk"));
}

/** Усі тварини одного власника, також усиновлені й приховані. Для його кабінету. */
export async function listOwnAnimals(ownerId: string): Promise<Animal[]> {
  const { data, error } = await db()
    .from("animals")
    .select(ANIMAL_FIELDS)
    .eq("owner_id", ownerId)
    .order("id")
    .order("is_main", { referencedTable: "photos", ascending: false })
    .overrideTypes<Animal[], { merge: false }>();
  if (error) throw error;
  return data;
}

/** Одна тварина цього власника, також прихована. Чужа тварина для нього не існує, тому 404. */
export async function getOwnAnimal(ownerId: string, id: number): Promise<Animal> {
  const { data, error } = await db()
    .from("animals")
    .select(ANIMAL_FIELDS)
    .eq("id", id)
    .eq("owner_id", ownerId)
    .order("is_main", { referencedTable: "photos", ascending: false })
    // Решта в тому порядку, у якому їх додали
    .order("id", { referencedTable: "photos" })
    .maybeSingle<Animal>();
  if (error) throw error;
  if (!data) throw new HttpError(404, "Тварину не знайдено");
  return data;
}

export async function getAnimal(id: number): Promise<Animal | null> {
  if (!supabase) return demoAnimals.find((a) => a.id === id) ?? null;

  const { data, error } = await supabase
    .from("animals")
    .select(ANIMAL_FIELDS)
    .eq("id", id)
    .neq("status", "hidden")
    .not("owner_id", "in", await closedOwners())
    .order("is_main", { referencedTable: "photos", ascending: false })
    // Решта в тому порядку, у якому їх додали
    .order("id", { referencedTable: "photos" })
    .maybeSingle<Animal>();
  if (error) throw error;
  return data;
}

/**
 * Стовпець transfer_terms додано в базу пізніше за інші. Поки його немає, зберігаємо тварину без нього,
 * а якщо умови вже написано, пояснюємо, чому вони не збережуться.
 */
async function checkTerms(data: NewAnimal): Promise<Partial<NewAnimal>> {
  const { error } = await db().from("animals").select("transfer_terms").limit(1);
  // 42703: такого стовпця в таблиці немає
  if (error?.code !== "42703") return data;
  if (data.transfer_terms) {
    throw new HttpError(400, "Умови передачі поки не можна зберегти: у таблиці animals немає стовпця transfer_terms");
  }
  const { transfer_terms, ...rest } = data;
  return rest;
}

/** Записує нову тварину разом із фото, якщо вони є. Статус available база ставить сама. */
export async function createAnimal(ownerId: string, data: NewAnimal, photos: PhotoChanges): Promise<{ id: number }> {
  const { data: animal, error } = await db()
    .from("animals")
    .insert({ ...(await checkTerms(data)), owner_id: ownerId })
    .select("id")
    .single<{ id: number }>();
  // 23503: у таблиці species немає типу з таким кодом
  if (error?.code === "23503") throw new HttpError(400, "Обери тип тварини зі списку");
  if (error) throw error;

  try {
    await savePhotos(animal.id, photos);
  } catch (err) {
    // Фото не збереглися: прибираємо й тварину, щоб після повторної спроби їх не стало дві
    await db().from("animals").delete().eq("id", animal.id);
    throw err;
  }
  return animal;
}

/** Змінює дані тварини та її фото. Статус тут не змінюється: він залежить від запитів. */
export async function updateAnimal(ownerId: string, id: number, data: NewAnimal, photos: PhotoChanges) {
  await checkPhotoCount(id, photos);
  const { data: updated, error } = await db()
    .from("animals")
    .update(await checkTerms(data))
    .eq("id", id)
    // Власник стоїть у самому UPDATE, тому чужу тварину змінити не можна
    .eq("owner_id", ownerId)
    .select("id");
  if (error?.code === "23503") throw new HttpError(400, "Обери тип тварини зі списку");
  if (error) throw error;
  if (updated.length === 0) throw new HttpError(404, "Тварину не знайдено");

  await savePhotos(id, photos);
}
