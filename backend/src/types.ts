// Назви полів збігаються з назвами колонок у базі даних.

export type Role = "user" | "shelter" | "admin";
export type ShelterStatus = "pending" | "approved" | "rejected";
export type AnimalStatus = "available" | "reserved" | "adopted" | "hidden";

/** Стать: 0 дівчинка, 1 хлопчик */
export type Sex = 0 | 1;

export interface Species {
  id: number;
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
  size: number; // 1 маленький, 2 середній, 3 великий
  vaccinated: boolean;
  sterilized: boolean;
  description: string;
  // Критерії для підбору. null означає, що власник цього не вказав.
  activity_level: number | null; // 1 низький, 2 помірний, 3 високий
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
}

/** Те, що власник заповнює у формі «Додати тварину». Решту полів ставить backend або база. */
export type NewAnimal = Omit<Animal, "id" | "status" | "species" | "owner" | "photos"> & { species_id: number };

/** Відповіді людини на питання підбору. Що означає кожне число, написано в lib/format.ts у frontend. */
export interface MatchAnswers {
  housing: number;
  home_time: number;
  experience_level: number;
  has_children: boolean;
  has_pets: boolean;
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

export interface AnimalFilters {
  species?: number;
  shelter?: string;
  sex?: Sex;
  children?: boolean;
  search?: string;
}
