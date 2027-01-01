// Каталог: фільтри, пошук і те, яких тварин гість бачити не має.
import { insertRow, resetDb } from "./helpers/fakeSupabase";
import { addAnimal, addShelter, addUser, get, type Person } from "./helpers/testData";

let lviv: Person;
let kyiv: Person;
beforeEach(() => {
  resetDb();
  lviv = addShelter();
  kyiv = addShelter({ name: "Хвостата варта", city: "Київ" });
  addAnimal(lviv, { name: "Барні", breed: "Метис лабрадора" });
  addAnimal(lviv, { name: "Мурка", species_code: "cat", sex: "female", good_with_children: false });
  addAnimal(kyiv, { name: "Пушинка", species_code: "rabbit", sex: "female", good_with_children: null });
});

/** Імена тварин, які повернув каталог. */
async function find(query: Record<string, string> = {}) {
  const response = await get(`/animals?${new URLSearchParams(query)}`);
  expect(response.status).toBe(200);
  return response.body.map((a: { name: string }) => a.name);
}

describe("фільтри", () => {
  test("без фільтрів - усі", async () => expect(await find()).toEqual(["Барні", "Мурка", "Пушинка"]));
  test("один тип", async () => expect(await find({ species: "dog" })).toEqual(["Барні"]));
  test("кілька типів через кому", async () => expect(await find({ species: "dog,cat" })).toEqual(["Барні", "Мурка"]));
  test("стать", async () => expect(await find({ sex: "female" })).toEqual(["Мурка", "Пушинка"]));
  test("місто власника", async () => expect(await find({ city: "Київ" })).toEqual(["Пушинка"]));
  test("притулок", async () => expect(await find({ shelter: lviv.id })).toEqual(["Барні", "Мурка"]));
  test("діти: «не знаю» не означає «так»", async () => expect(await find({ children: "true" })).toEqual(["Барні"]));
  test("разом діють усі фільтри", async () => expect(await find({ sex: "female", city: "Львів" })).toEqual(["Мурка"]));
  test("нічого не підійшло", async () => expect(await find({ species: "parrot" })).toEqual([]));
});

describe("пошук", () => {
  test("частина імені, великі й малі літери однакові", async () => expect(await find({ search: "мУР" })).toEqual(["Мурка"]));
  test("порода", async () => expect(await find({ search: "лабрадор" })).toEqual(["Барні"]));
  test("пробіли по краях не заважають", async () => expect(await find({ search: "  Барні " })).toEqual(["Барні"]));
  test("коми й дужки не ламають запит до бази", async () => expect(await find({ search: "Барні),(" })).toEqual(["Барні"]));
});

describe("кого не видно", () => {
  test.each(["reserved", "adopted", "hidden"])("тварини зі статусом %s немає в каталозі", async (status) => {
    addAnimal(lviv, { name: "Зайва", status });
    expect(await find({ search: "Зайва" })).toEqual([]);
  });

  test("зарезервовану можна відкрити за посиланням, а приховану ні", async () => {
    const reserved = addAnimal(lviv, { status: "reserved" });
    const hidden = addAnimal(lviv, { status: "hidden" });
    expect((await get(`/animals/${reserved.id}`)).status).toBe(200);
    expect((await get(`/animals/${hidden.id}`)).status).toBe(404);
  });
});

test("міста - без повторів, за абеткою і без порожніх", async () => {
  addAnimal(addUser({ city: "Івано-Франківськ" }));
  addAnimal(addUser({ city: null }));
  addAnimal(addUser({ city: "Одеса" }), { status: "adopted" });
  expect((await get("/animals/cities")).body).toEqual(["Івано-Франківськ", "Київ", "Львів"]);
});

test("одна тварина приходить разом із типом і власником, але без телефону власника", async () => {
  const animal = addAnimal(lviv, { name: "Рекс" });
  const { body } = await get(`/animals/${animal.id}`);
  expect(body).toMatchObject({ name: "Рекс", species: { code: "dog", name: "Собака" }, photos: [] });
  expect(body.owner).toEqual({ id: lviv.id, name: "Теплий дім", city: "Львів", role: "shelter" });
});

test("неправильний номер - 400, неіснуючий - 404, невідома адреса - 404", async () => {
  expect((await get("/animals/abc")).status).toBe(400);
  expect((await get("/animals/99999")).status).toBe(404);
  expect((await get("/animals?shelter=1")).status).toBe(400);
  expect((await get("/nothing")).status).toBe(404);
});

test("головне фото стоїть першим", async () => {
  const animal = addAnimal(lviv);
  insertRow("animal_photos", { animal_id: animal.id, url: "other.jpg" });
  insertRow("animal_photos", { animal_id: animal.id, url: "main.jpg", is_main: true });
  const { body } = await get(`/animals/${animal.id}`);
  expect(body.photos.map((p: { url: string }) => p.url)).toEqual(["main.jpg", "other.jpg"]);
});

test("типи тварин для фільтра", async () => {
  expect((await get("/species")).body).toContainEqual({ code: "cat", name: "Кіт" });
});
