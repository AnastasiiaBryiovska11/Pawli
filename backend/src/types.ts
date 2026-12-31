// Назви полів збігаються з назвами колонок у базі даних.

export type Role = "user" | "shelter" | "admin";
export type ShelterStatus = "pending" | "approved" | "rejected";
export type AnimalStatus = "available" | "reserved" | "adopted" | "hidden";

// Варіанти, які зберігаються в базі словами. Українські підписи до них - у lib/format.ts у frontend.
export type Sex = "female" | "male";
export type Size = "small" | "medium" | "large";
export type ActivityLevel = "low" | "medium" | "high";

export interface Species {
  code: string; // dog, cat, rabbit, parrot
  name: string;
}

/** Притулок: поля з таблиць accounts і shelters разом. */
export interface Shelter {
  id: string;
  name: string;
  city: string;
  phone: string;
  address: string;
  description: string;
  // Лежить в auth.users, тому є лише на сторінці одного притулку
  email?: string;
}

/** Той, хто ввійшов на сайт. */
export interface Account {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  // Фото з Google. null, якщо людина зареєструвалася поштою.
  avatar_url: string | null;
  // Адреса й опис є лише у притулку
  address: string | null;
  description: string | null;
  // Є лише у притулку. На сайті видно притулки зі статусом approved
  shelter_status: ShelterStatus | null;
}

/** Відповідь на питання «хто ввійшов». */
export interface Who {
  account: Account | null;
  // Людина вже ввійшла через Google, але ще не вибрала, хто вона, і рядка в accounts немає
  new_user: { name: string; email: string } | null;
}

export interface Session {
  access_token: string;
  refresh_token: string;
}

export interface Animal {
  id: number;
  name: string;
  breed: string | null;
  sex: Sex;
  birth_date: string;
  color: string | null;
  size: Size;
  vaccinated: boolean;
  sterilized: boolean;
  description: string;
  // Критерії для підбору. null означає, що власник цього не вказав.
  activity_level: ActivityLevel | null;
  indoor: boolean | null;
  trained: boolean | null;
  good_with_children: boolean | null;
  good_with_pets: boolean | null;
  has_special_needs: boolean;
  status: AnimalStatus;
  species: Species;
  // Власником може бути і притулок, і звичайна людина
  owner: { id: string; name: string; city: string | null; role: Role };
  photos: { url: string }[];
  // Є лише тоді, коли тварин дивиться людина, яка пройшла підбір
  match?: Match;
}

/** Те, що власник заповнює у формі тварини, коли додає або редагує її. Решту полів ставить backend або база. */
export type NewAnimal = Omit<Animal, "id" | "status" | "species" | "owner" | "photos" | "match"> & { species_code: string };

/** Відповіді людини на питання підбору. */
export interface MatchAnswers {
  housing: "flat" | "house" | "other";
  home_time: "all_day" | "most_of_day" | "evenings" | "rarely";
  care_time: "under_1h" | "1_2h" | "3_4h" | "over_4h";
  activity_level: ActivityLevel;
  experience_level: "first_pet" | "had_before" | "has_now";
  has_children: boolean;
  // Окремого питання немає: true, якщо experience_level дорівнює has_now
  has_pets: boolean;
  preferred_species: "dog" | "cat" | "other" | "any";
  preferred_age: "baby" | "young" | "adult" | "senior" | "any";
  special_needs: boolean;
}

/** Збіг людини з твариною. У базі не зберігається, backend рахує його щоразу. */
export interface Match {
  percent: number;
  not_for_children: boolean;
}

/** Відповідь сторінці підбору. */
export interface MatchResult {
  // false, якщо людина ще не відповіла на питання
  answered: boolean;
  // true, якщо тварин потрібного типу немає і тут усі інші
  other_species: boolean;
  animals: Animal[];
}

/** Запит на усиновлення разом із твариною і тим, хто його надіслав. */
export interface Application {
  id: number;
  match_percent: number | null;
  meeting_at: string | null;
  owner_comment: string | null;
  created_at: string;
  // Номери й назви статусів лежать у таблиці application_statuses
  status: { id: number; name: string };
  cancel_reason: { name: string } | null;
  user: { id: string; name: string };
  animal: Animal;
}

/** Один запит на сторінці власника: ще й контакти людини, її відповіді та історія статусів. */
export interface ApplicationDetails extends Application {
  motivation: string;
  preferred_time: string;
  user: { id: string; name: string; phone: string | null; city: string | null; email: string };
  // null, якщо людина не проходила підбір
  answers: MatchAnswers | null;
  history: { id: number; changed_at: string; status: { name: string } }[];
}

/** Те, що людина пише в запиті. */
export interface NewApplication {
  animal_id: number;
  motivation: string;
  preferred_time: string;
}

/** Рішення власника тварини. */
export interface Decision {
  status_id: number;
  meeting_at: string | null;
  owner_comment: string | null;
}

export interface AnimalFilters {
  species?: string;
  shelter?: string;
  sex?: Sex;
  children?: boolean;
  search?: string;
}
