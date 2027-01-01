// Запити на усиновлення: подання, рішення власника і що після цього стається з твариною та іншими запитами.
import { resetDb, type Row, tables } from "./helpers/fakeSupabase";
import { addAnimal, addAnswers, addApplication, addShelter, addUser, get, type Person, post, put, row } from "./helpers/testData";

let shelter: Person;
let user: Person;
let animal: Row;
beforeEach(() => {
  resetDb();
  shelter = addShelter();
  user = addUser({ name: "Марта" });
  animal = addAnimal(shelter);
});

const apply = (who: Person, data: Row = {}) =>
  post("/applications", { animal_id: animal.id, motivation: "Маю подвір'я", preferred_time: "Субота", ...data }, who);
const decide = (application: Row, data: Row, who = shelter) => put(`/account/requests/${application.id}`, data, who);

describe("подання", () => {
  test("запит зберігається як новий, потрапляє в історію, а власник отримує сповіщення", async () => {
    addAnswers(user);
    const response = await apply(user);
    expect(response.status).toBe(201);
    const { id } = response.body;
    expect(row("applications", id)).toMatchObject({ user_id: user.id, status_id: 1, match_percent: 100 });
    expect(tables.application_history).toMatchObject([{ application_id: id, status_id: 1, changed_by: user.id }]);
    expect(tables.notifications).toMatchObject([{ account_id: shelter.id, application_id: id, type: "new_request" }]);
  });

  test("без підбору запит теж можна подати, відсоток порожній", async () => {
    const { body } = await apply(user);
    expect(row("applications", body.id).match_percent).toBeNull();
  });

  test("відсоток у запиті не змінюється, коли людина змінює відповіді", async () => {
    const saved = addAnswers(user);
    const { body } = await apply(user);
    saved.activity_level = "low";
    expect((await get(`/account/requests/${body.id}`, shelter)).body.match_percent).toBe(100);
  });

  test.each([
    ["порожня мотивація", { motivation: "  " }],
    ["немає часу зустрічі", { preferred_time: undefined }],
    ["неправильний номер тварини", { animal_id: "abc" }],
    ["текст понад 2000 символів", { motivation: "а".repeat(2001) }],
  ])("%s - 400", async (_name, data) => {
    expect((await apply(user, data)).status).toBe(400);
    expect(tables.applications).toHaveLength(0);
  });

  test("без телефону - 400 з поясненням", async () => {
    const response = await apply(addUser({ phone: null }));
    expect(response.status).toBe(400);
    expect(response.body.error).toContain("телефон");
  });

  test("притулок подати запит не може - 403, на свою тварину теж - 403", async () => {
    expect((await apply(addShelter())).status).toBe(403);
    const own = addAnimal(user);
    expect((await apply(user, { animal_id: own.id })).status).toBe(403);
  });

  test("тварина зарезервована - 409, прихована або неіснуюча - 404", async () => {
    animal.status = "reserved";
    expect((await apply(user)).status).toBe(409);
    animal.status = "hidden";
    expect((await apply(user)).status).toBe(404);
    expect((await apply(user, { animal_id: 99999 })).status).toBe(404);
  });

  test("другий активний запит на ту саму тварину - 409, після відмови - можна", async () => {
    const { body } = await apply(user);
    expect((await apply(user)).status).toBe(409);
    row("applications", body.id).status_id = 6;
    expect((await apply(user)).status).toBe(201);
  });
});

describe("рішення власника змінює статус тварини", () => {
  test.each([
    [2, "На розгляді", "available"],
    [3, "Знайомство призначено", "reserved"],
    [4, "Схвалено", "reserved"],
    [5, "Усиновлено", "adopted"],
    [6, "Відхилено", "available"],
  ])("статус %i, «%s»: тварина %s", async (status_id, name, expected) => {
    const application = addApplication(user, animal);
    const response = await decide(application, { status_id, meeting_at: "2027-01-09T12:00" });
    expect(response.status).toBe(200);
    expect(response.body.status.name).toBe(name);
    expect(animal.status).toBe(expected);
  });

  test("після відмови зарезервована тварина знову доступна", async () => {
    const application = addApplication(user, animal, 3);
    animal.status = "reserved";
    await decide(application, { status_id: 6 });
    expect(animal.status).toBe("available");
  });

  test("приховану адміном тварину рішення не повертає на сайт", async () => {
    animal.status = "hidden";
    await decide(addApplication(user, animal), { status_id: 3, meeting_at: "2027-01-09T12:00" });
    expect(animal.status).toBe("hidden");
  });
});

describe("правила статусів", () => {
  test("зміна потрапляє в історію, людина отримує сповіщення", async () => {
    const application = addApplication(user, animal);
    await decide(application, { status_id: 2 });
    expect(tables.application_history).toMatchObject([{ status_id: 2, changed_by: shelter.id }]);
    expect(tables.notifications).toMatchObject([{ account_id: user.id, type: "status_changed", status_id: 2 }]);
  });

  test("новий лише коментар: без рядка в історії і без сповіщення", async () => {
    const application = addApplication(user, animal, 2);
    await decide(application, { status_id: 2, owner_comment: " Передзвоню " });
    expect(application.owner_comment).toBe("Передзвоню");
    expect(tables.application_history).toHaveLength(0);
    expect(tables.notifications).toHaveLength(0);
  });

  test("знайомство без часу або з неправильним часом - 400", async () => {
    const application = addApplication(user, animal);
    expect((await decide(application, { status_id: 3 })).status).toBe(400);
    expect((await decide(application, { status_id: 3, meeting_at: "колись" })).status).toBe(400);
    expect(application.status_id).toBe(1);
  });

  test.each([1, 7, 8, "x", undefined])("статус %s власник поставити не може - 400", async (status_id) => {
    expect((await decide(addApplication(user, animal), { status_id })).status).toBe(400);
  });

  test.each([5, 6, 7])("завершений запит (статус %i) змінити не можна - 409", async (status_id) => {
    const application = addApplication(user, animal, status_id);
    expect((await decide(application, { status_id: 2 })).status).toBe(409);
    expect(application.status_id).toBe(status_id);
  });

  test("схвалити можна лише один запит на тварину", async () => {
    addApplication(user, animal, 4);
    const second = addApplication(addUser(), animal);
    expect((await decide(second, { status_id: 4 })).status).toBe(409);
    expect((await decide(second, { status_id: 5 })).status).toBe(409);
    expect(second.status_id).toBe(1);
  });
});

test("після усиновлення решту активних запитів на цю тварину відхилено, інші не змінено", async () => {
  const second = addUser();
  const winner = addApplication(user, animal, 4);
  const active = addApplication(second, animal, 2);
  const cancelled = addApplication(addUser(), animal, 7);
  const aboutOther = addApplication(second, addAnimal(shelter));

  await decide(winner, { status_id: 5 });

  expect([winner, active, cancelled, aboutOther].map((a) => a.status_id)).toEqual([5, 6, 7, 1]);
  expect(tables.application_history.map((h) => [h.application_id, h.status_id])).toEqual([[winner.id, 5], [active.id, 6]]);
  expect(tables.notifications.map((n) => [n.account_id, n.status_id])).toEqual([[user.id, 5], [second.id, 6]]);
});

describe("що бачать сторони", () => {
  test("власник бачить контакти, відповіді й історію", async () => {
    addAnswers(user, { has_children: true });
    const { body: created } = await apply(user);
    const { body } = await get(`/account/requests/${created.id}`, shelter);
    expect(body.user).toEqual({ id: user.id, name: "Марта", phone: "+380 67 000 00 00", city: "Львів", email: user.email });
    expect(body).toMatchObject({ motivation: "Маю подвір'я", preferred_time: "Субота", answers: { has_children: true } });
    expect(body.history).toMatchObject([{ status: { name: "Новий" } }]);
  });

  test("людина бачить статус, час знайомства і коментар", async () => {
    await decide(addApplication(user, animal), { status_id: 3, meeting_at: "2027-01-09T12:00:00Z", owner_comment: "Чекаємо" });
    const { body } = await get("/account/applications", user);
    expect(body).toMatchObject([{
      status: { id: 3, name: "Знайомство призначено" }, meeting_at: "2027-01-09T12:00:00.000Z", owner_comment: "Чекаємо",
      animal: { name: "Барні", owner: { name: "Теплий дім" } },
    }]);
  });
});
