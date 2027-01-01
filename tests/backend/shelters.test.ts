// Притулки: шлях від реєстрації до затвердження адміном і решта кабінету адміна.
import { resetDb, tables, tokenOf } from "./helpers/fakeSupabase";
import { addAdmin, addAnimal, addAnswers, addApplication, addShelter, addUser, get, type Person, post, put } from "./helpers/testData";

let admin: Person;
beforeEach(() => {
  resetDb();
  admin = addAdmin();
});

const setStatus = (id: string, status: string) => put(`/admin/shelters/${id}`, { status }, admin);

test("новий притулок і його тварини з'являються на сайті лише після затвердження", async () => {
  const form = { role: "shelter", name: "Мала лапка", city: "Луцьк", address: "вул. Тестова, 7", phone: "+380 50 000 00 00",
    email: "lapka@example.com", password: "password1" };
  const { body } = await post("/auth/register", form);
  const { id } = body.account;
  const shelter = { id, token: tokenOf(id), email: form.email };
  expect(body.account.shelter_status).toBe("pending");
  const animal = addAnimal(shelter);

  /** Що зараз бачить гість. */
  const visible = async () => ({
    shelters: (await get("/shelters")).body.length,
    page: (await get(`/shelters/${id}`)).status,
    animals: (await get("/animals")).body.length,
    animal: (await get(`/animals/${animal.id}`)).status,
    cities: (await get("/animals/cities")).body,
  });
  const nothing = { shelters: 0, page: 404, animals: 0, animal: 404, cities: [] };
  const everything = { shelters: 1, page: 200, animals: 1, animal: 200, cities: ["Луцьк"] };

  expect(await visible()).toEqual(nothing);
  expect((await setStatus(id, "approved")).body).toEqual({ id, status: "approved" });
  expect(await visible()).toEqual(everything);
  await setStatus(id, "rejected");
  expect(await visible()).toEqual(nothing);

  // Свій кабінет притулок бачить завжди
  expect((await get("/account/animals", shelter)).body).toHaveLength(1);
});

test("на тварину незатвердженого притулку запит не подати - 404", async () => {
  const animal = addAnimal(addShelter({}, "pending"));
  const form = { animal_id: animal.id, motivation: "Хочу", preferred_time: "Субота" };
  expect((await post("/applications", form, addUser())).status).toBe(404);
});

test("статус лише approved або rejected, притулок має існувати", async () => {
  const shelter = addShelter();
  expect((await setStatus(shelter.id, "pending")).status).toBe(400);
  expect((await setStatus("1", "approved")).status).toBe(400);
  expect((await setStatus("00000000-0000-4000-8000-000000000000", "approved")).status).toBe(404);
});

test("у списку адміна спершу ті, хто чекає на рішення", async () => {
  addShelter({ name: "Заблокований" }, "rejected");
  addAnimal(addShelter({ name: "Затверджений" }));
  addShelter({ name: "Новий" }, "pending");
  const { body } = await get("/admin/shelters", admin);
  expect(body.map((s: { name: string; animals_count: number }) => [s.name, s.animals_count]))
    .toEqual([["Новий", 0], ["Затверджений", 1], ["Заблокований", 0]]);
});

test("числа на «Огляді»", async () => {
  const user = addUser();
  const animal = addAnimal(addShelter());
  addShelter({}, "pending");
  addApplication(user, animal, 5);
  addApplication(user, addAnimal(user), 1);
  expect((await get("/admin/stats", admin)).body)
    .toEqual({ users: 1, shelters: 2, pending_shelters: 1, animals: 2, applications: 2, adopted: 1 });
});

describe("приховування тварини", () => {
  const hide = (id: number, hidden: unknown) => put(`/admin/animals/${id}`, { hidden }, admin);

  test("зникає з каталогу, але лишається у списку адміна і власника", async () => {
    const shelter = addShelter();
    const animal = addAnimal(shelter);
    expect((await hide(animal.id, true)).body).toEqual({ id: animal.id, status: "hidden" });
    expect((await get("/animals")).body).toHaveLength(0);
    expect((await get("/admin/animals", admin)).body).toHaveLength(1);
    expect((await get("/account/animals", shelter)).body).toHaveLength(1);
  });

  test("після повернення статус залежить від запитів на неї", async () => {
    const animal = addAnimal(addShelter(), { status: "hidden" });
    addApplication(addUser(), animal, 3);
    expect((await hide(animal.id, false)).body.status).toBe("reserved");
    tables.applications = [];
    expect((await hide(animal.id, false)).body.status).toBe("available");
  });

  test("hidden має бути true або false, тварина має існувати", async () => {
    expect((await hide(1, "так")).status).toBe(400);
    expect((await hide(99999, true)).status).toBe(404);
  });
});

test("список притулків: за абеткою, з типами доступних тварин, без особистих даних", async () => {
  const second = addShelter({ name: "Ялинка" });
  const first = addShelter({ name: "Іскра" });
  addAnimal(second);
  addAnimal(second);
  addAnimal(second, { species_code: "cat", status: "adopted" });
  const { body } = await get("/shelters");
  expect(body.map((s: { name: string; species: string[] }) => [s.name, s.species])).toEqual([["Іскра", []], ["Ялинка", ["dog"]]]);
  expect(Object.keys(body[0]).sort()).toEqual(["address", "avatar_url", "city", "description", "id", "name", "phone", "species"]);
  expect((await get(`/shelters/${first.id}`)).body.email).toBe(first.email);
});

test("адмін не бачить відповідей підбору і мотивації у своїх списках", async () => {
  const user = addUser();
  addAnswers(user);
  addApplication(user, addAnimal(addShelter()), 1, { motivation: "Особиста причина" });
  const lists = await Promise.all(["/admin/stats", "/admin/shelters", "/admin/animals"].map((url) => get(url, admin)));
  expect(JSON.stringify(lists.map((l) => l.body))).not.toMatch(/Особиста причина|home_time/);
});
