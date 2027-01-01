// «Додати тварину» і «Редагувати тварину»: перевірка полів форми та робота з фото.
import request from "supertest";
import { app } from "../../backend/src/app";
import { brokenTables, files, FILES_URL, insertRow, resetDb, tables } from "./helpers/fakeSupabase";
import { addAnimal, addShelter, addUser, get, type Person, row } from "./helpers/testData";

let shelter: Person;
beforeEach(() => {
  resetDb();
  shelter = addShelter();
});

// Форма надсилає все текстом
const form: Record<string, string> = {
  name: "Мурка", species_code: "cat", breed: "", birth_date: "2023-05-10", color: "", size: "small", description: "Лагідна",
  sex: "female", vaccinated: "true", sterilized: "false", activity_level: "low", indoor: "true", trained: "unknown",
  good_with_children: "unknown", good_with_pets: "false", has_special_needs: "false", transfer_terms: "",
};

interface Photos { photo?: string; photos?: string[]; removed?: number[] }

/** Надсилає форму тварини з фото, як браузер. Без id додає нову, з id змінює. */
function save(data: Record<string, string | undefined> = {}, { photo, photos = [], removed = [] }: Photos = {}, id?: number) {
  const url = "/api/account/animals";
  const call = (id ? request(app).put(`${url}/${id}`) : request(app).post(url)).set("Authorization", `Bearer ${shelter.token}`);
  for (const [name, value] of Object.entries({ ...form, ...data })) if (value !== undefined) call.field(name, value);
  for (const photoId of removed) call.field("removed_photos", String(photoId));
  if (photo) call.attach("photo", Buffer.from(photo), `${photo}.jpg`);
  for (const other of photos) call.attach("photos", Buffer.from(other), `${other}.jpg`);
  return call;
}

/** Вміст файлів, на які посилаються фото тварини: спершу головне. */
async function photosOf(id: number): Promise<string[]> {
  const { body } = await get(`/account/animals/${id}`, shelter);
  return body.photos.map(({ url }: { url: string }) => files.get(url.replace(FILES_URL, ""))?.toString());
}

describe("поля форми", () => {
  test("«Не знаю» і порожні поля зберігаються як null, власник - той, хто ввійшов", async () => {
    const response = await save({ owner_id: addUser().id });
    expect(response.status).toBe(201);
    expect(row("animals", response.body.id)).toMatchObject({
      owner_id: shelter.id, status: "available", name: "Мурка", breed: null, color: null, transfer_terms: null,
      vaccinated: true, sterilized: false, trained: null, good_with_children: null, good_with_pets: false,
    });
  });

  test("звичайна людина теж може віддавати тварин", async () => {
    shelter = addUser();
    expect((await save()).status).toBe(201);
  });

  test.each([
    ["без імені", { name: " " }],
    ["без опису", { description: "" }],
    ["невідомий тип", { species_code: "dragon" }],
    ["невідомий розмір", { size: "giant" }],
    ["щеплення «не знаю»", { vaccinated: "unknown" }],
    ["31 лютого", { birth_date: "2023-02-31" }],
    ["дата в майбутньому", { birth_date: "2999-01-01" }],
    ["дата до 1950 року", { birth_date: "1949-12-31" }],
    ["опис понад 2000 символів", { description: "а".repeat(2001) }],
  ])("%s - 400", async (_name, data) => {
    expect((await save(data)).status).toBe(400);
    expect(tables.animals).toHaveLength(0);
  });
});

describe("фото", () => {
  test("головне та інші зберігаються, головне перше", async () => {
    const { body } = await save({}, { photo: "main", photos: ["a", "b"] });
    expect(await photosOf(body.id)).toEqual(["main", "a", "b"]);
  });

  test("без головного ним стає перше з інших", async () => {
    const { body } = await save({}, { photos: ["a", "b"] });
    expect(tables.animal_photos.map((p) => p.is_main)).toEqual([true, false]);
    expect(await photosOf(body.id)).toEqual(["a", "b"]);
  });

  test("без нового фото старе лишається, а з новим старий файл зникає", async () => {
    const { body } = await save({}, { photo: "old" });
    await save({ name: "Муся" }, {}, body.id);
    expect(row("animals", body.id).name).toBe("Муся");
    expect(await photosOf(body.id)).toEqual(["old"]);
    await save({}, { photo: "new" }, body.id);
    expect(await photosOf(body.id)).toEqual(["new"]);
    expect(files.size).toBe(1);
  });

  test("інших фото не більше 5, разом зі збереженими", async () => {
    const { body } = await save({}, { photo: "main", photos: ["1", "2", "3", "4", "5"] });
    expect((await save({}, { photos: ["6"] }, body.id)).status).toBe(400);
    expect((await save({}, { photos: ["1", "2", "3", "4", "5", "6"] })).status).toBe(400);
    // Одне прибрали, на його місце додали нове
    const first = tables.animal_photos.find((p) => !p.is_main)!;
    expect((await save({}, { photos: ["6"], removed: [first.id] }, body.id)).status).toBe(200);
    expect(await photosOf(body.id)).toEqual(["main", "2", "3", "4", "5", "6"]);
  });

  test("прибрати головне фото чи фото чужої тварини не можна", async () => {
    const { body } = await save({}, { photo: "main" });
    const other = insertRow("animal_photos", { animal_id: addAnimal(addShelter()).id, url: "чуже" });
    await save({}, { removed: [tables.animal_photos[0].id, other.id] }, body.id);
    expect(tables.animal_photos).toHaveLength(2);
  });

  test("фото не збереглося: тварини без фото й зайвих файлів не лишається", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    brokenTables.add("animal_photos");
    expect((await save({}, { photo: "main" })).status).toBe(500);
    expect(tables.animals).toHaveLength(0);
    expect(files.size).toBe(0);
    log.mockRestore();
  });
});
