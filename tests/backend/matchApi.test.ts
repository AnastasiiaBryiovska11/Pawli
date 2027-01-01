// Підбір через API: збереження відповідей і список тварин для людини.
import { resetDb, tables } from "./helpers/fakeSupabase";
import { addAnimal, addAnswers, addShelter, addUser, answers, get, type Person, put } from "./helpers/testData";

let shelter: Person;
let user: Person;
beforeEach(() => {
  resetDb();
  shelter = addShelter();
  user = addUser();
});

// З форми «Так» і «Ні» приходять словами true і false
const form = { ...answers, has_children: "true", special_needs: "false", experience_level: "has_now" };
const names = (animals: { name: string }[]) => animals.map((a) => a.name);

describe("відповіді на питання", () => {
  test("зберігаються, а наявність тварин backend визначає сам", async () => {
    const response = await put("/account/answers", form, user);
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ has_children: true, special_needs: false, has_pets: true });
    expect((await get("/account/answers", user)).body).toEqual(response.body);
  });

  test("друге проходження замінює перше, а не додає рядок", async () => {
    await put("/account/answers", form, user);
    await put("/account/answers", { ...form, housing: "house" }, user);
    expect(tables.match_answers).toHaveLength(1);
    expect(tables.match_answers[0].housing).toBe("house");
  });

  test("невідомий варіант або пропущене питання - помилка 400", async () => {
    expect((await put("/account/answers", { ...form, housing: "castle" }, user)).status).toBe(400);
    expect((await put("/account/answers", { ...form, home_time: undefined }, user)).status).toBe(400);
    expect(tables.match_answers).toHaveLength(0);
  });

  test("притулок підбір не проходить - 403", async () => {
    expect((await put("/account/answers", form, shelter)).status).toBe(403);
  });
});

describe("результат підбору", () => {
  test("без відповідей - answered: false", async () => {
    addAnimal(shelter);
    expect((await get("/match", user)).body).toEqual({ answered: false, other_species: false, animals: [] });
  });

  test("від найбільшого збігу до найменшого", async () => {
    addAnswers(user);
    addAnimal(shelter, { name: "Середній", activity_level: "high" });
    addAnimal(shelter, { name: "Гірший", indoor: false });
    addAnimal(shelter, { name: "Найкращий" });
    const { body } = await get("/match", user);
    expect(names(body.animals)).toEqual(["Найкращий", "Середній", "Гірший"]);
    expect(body.animals[0].match.percent).toBe(100);
  });

  test("лише той тип, який людина хоче; «інша тварина» - не собака і не кіт", async () => {
    addAnimal(shelter, { name: "Пес" });
    addAnimal(shelter, { name: "Кіт", species_code: "cat" });
    addAnimal(shelter, { name: "Кролик", species_code: "rabbit" });
    const saved = addAnswers(user, { preferred_species: "cat" });
    expect(names((await get("/match", user)).body.animals)).toEqual(["Кіт"]);
    saved.preferred_species = "other";
    expect(names((await get("/match", user)).body.animals)).toEqual(["Кролик"]);
  });

  test("потрібного типу немає: показуємо інших і кажемо про це", async () => {
    addAnswers(user, { preferred_species: "cat" });
    addAnimal(shelter, { name: "Пес" });
    const { body } = await get("/match", user);
    expect(body.other_species).toBe(true);
    expect(names(body.animals)).toEqual(["Пес"]);
  });

  test("без своєї, зарезервованої і тварини незатвердженого притулку", async () => {
    addAnswers(user);
    addAnimal(user, { name: "Моя" });
    addAnimal(shelter, { name: "Зарезервована", status: "reserved" });
    addAnimal(addShelter({}, "pending"), { name: "Чекає притулок" });
    addAnimal(shelter, { name: "Доступна" });
    expect(names((await get("/match", user)).body.animals)).toEqual(["Доступна"]);
  });
});

describe("відсоток у каталозі", () => {
  test("є в людини з відповідями, а на своїй тварині його немає", async () => {
    addAnswers(user);
    const other = addAnimal(shelter);
    const own = addAnimal(user);
    expect((await get(`/animals/${other.id}`, user)).body.match.percent).toBe(100);
    expect((await get(`/animals/${own.id}`, user)).body.match).toBeUndefined();
  });

  test("гість і притулок відсотка не бачать", async () => {
    addAnswers(user);
    addAnimal(shelter);
    expect((await get("/animals")).body[0].match).toBeUndefined();
    expect((await get("/animals", shelter)).body[0].match).toBeUndefined();
  });
});
