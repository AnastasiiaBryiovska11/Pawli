// Короткі команди, якими тести створюють людей, притулки, тварин і запити.
import request from "supertest";
import { app } from "../../../backend/src/app";
import type { MatchAnswers } from "../../../backend/src/types";
import { addAuthUser, insertRow, type Row, tables, tokenOf } from "./fakeSupabase";

export interface Person { id: string; token: string; email: string }

/** Робить запит до API. who - хто ввійшов; без нього запит іде від гостя. */
function send(method: "get" | "post" | "put", url: string, body?: object, who?: Person) {
  const call = request(app)[method](`/api${url}`);
  if (who) call.set("Authorization", `Bearer ${who.token}`);
  return body ? call.send(body) : call;
}
export const get = (url: string, who?: Person) => send("get", url, undefined, who);
export const post = (url: string, body: object, who?: Person) => send("post", url, body, who);
export const put = (url: string, body: object, who?: Person) => send("put", url, body, who);

let number = 1;
function addPerson(role: string, data: Row): Person {
  const user = addAuthUser(`${role}${number++}@example.com`);
  insertRow("accounts", { id: user.id, role, name: "Олена", phone: "+380 67 000 00 00", city: "Львів", ...data });
  return { id: user.id, token: tokenOf(user.id), email: user.email };
}

export const addUser = (data: Row = {}) => addPerson("user", data);
export const addAdmin = () => addPerson("admin", { name: "Адмін" });
/** Притулок. За замовчуванням його вже затвердив адмін. */
export function addShelter(data: Row = {}, status = "approved"): Person {
  const shelter = addPerson("shelter", { name: "Теплий дім", ...data });
  insertRow("shelters", { id: shelter.id, address: "вул. Прикладна, 1", status });
  return shelter;
}

/** Тварина, яка підходить усім. У тесті міняємо лише те, що він перевіряє. */
export const animalRow = {
  name: "Барні", species_code: "dog", breed: null, sex: "male", birth_date: "2022-05-10", color: null, size: "medium",
  vaccinated: true, sterilized: true, description: "Товариський", activity_level: "medium", indoor: true, trained: true,
  good_with_children: true, good_with_pets: true, has_special_needs: false,
};
export const addAnimal = (owner: Person, data: Row = {}) => insertRow("animals", { ...animalRow, owner_id: owner.id, ...data });

export const answers: MatchAnswers = {
  housing: "flat", home_time: "all_day", care_time: "over_4h", activity_level: "medium", experience_level: "had_before",
  has_children: false, has_pets: false, preferred_species: "any", preferred_age: "any", special_needs: false,
};
export const addAnswers = (who: Person, data: Partial<MatchAnswers> = {}) =>
  insertRow("match_answers", { user_id: who.id, ...answers, ...data });

/** Запит, який уже лежить у базі. status - номер із таблиці application_statuses. */
export const addApplication = (who: Person, animal: Row, status_id = 1, data: Row = {}) =>
  insertRow("applications", {
    user_id: who.id, animal_id: animal.id, motivation: "Маю подвір'я", preferred_time: "Субота", status_id, ...data,
  });

/** Рядок таблиці за id: так тест бачить, що справді записалося в базу. */
export const row = (table: string, id: unknown) => tables[table].find((r) => r.id === id)!;
