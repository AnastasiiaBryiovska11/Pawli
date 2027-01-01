// Реєстрація, вхід і зміна своїх даних.
import { addAuthUser, brokenTables, resetDb, tables, tokenOf, users } from "./helpers/fakeSupabase";
import { addShelter, addUser, get, post, put, row } from "./helpers/testData";

beforeEach(resetDb);

const person = { role: "user", name: " Марта ", email: "marta@example.com", password: "password1" };
const shelter = { ...person, role: "shelter", name: "Теплий дім", city: "Львів", address: "вул. Прикладна, 1", phone: "+380 50 000 00 00" };

describe("реєстрація", () => {
  test("людина одразу входить, пароля у відповіді й у таблиці accounts немає", async () => {
    const response = await post("/auth/register", person);
    expect(response.status).toBe(201);
    const { session, account } = response.body;
    expect(account).toMatchObject({ role: "user", name: "Марта", email: "marta@example.com", shelter_status: null });
    expect(session.access_token).toBe(tokenOf(account.id));
    expect(JSON.stringify([response.body, tables.accounts])).not.toContain("password1");
  });

  test("притулок має чекати на затвердження", async () => {
    const { body } = await post("/auth/register", shelter);
    expect(body.account).toMatchObject({ role: "shelter", city: "Львів", address: "вул. Прикладна, 1", shelter_status: "pending" });
  });

  test.each([
    ["без ролі", { ...person, role: undefined }],
    ["без імені", { ...person, name: " " }],
    ["без пошти", { ...person, email: "" }],
    ["пароль із 7 символів", { ...person, password: "1234567" }],
    ["пароль понад 72 байти: 40 українських літер", { ...person, password: "п".repeat(40) }],
    ["притулок без адреси", { ...shelter, address: "" }],
    ["притулок без телефону", { ...shelter, phone: undefined }],
  ])("%s - 400", async (_name, form) => {
    expect((await post("/auth/register", form)).status).toBe(400);
    expect(users.size).toBe(0);
  });

  test("пошта вже зайнята - 409", async () => {
    await post("/auth/register", person);
    expect((await post("/auth/register", person)).status).toBe(409);
  });

  test("збій посередині: не лишається ні користувача, ні половини притулку", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    brokenTables.add("shelters");
    expect((await post("/auth/register", shelter)).status).toBe(500);
    expect(users.size).toBe(0);
    expect(tables.accounts).toHaveLength(0);
    log.mockRestore();
  });
});

describe("вхід", () => {
  test("правильний пароль - 200, неправильний і невідома пошта - однакова відповідь 401", async () => {
    await post("/auth/register", person);
    expect((await post("/auth/login", person)).body.account.name).toBe("Марта");
    const wrong = await post("/auth/login", { ...person, password: "password2" });
    const unknown = await post("/auth/login", { ...person, email: "nobody@example.com" });
    expect(wrong.status).toBe(401);
    // За текстом помилки не можна дізнатися, чи є така пошта на сайті
    expect(wrong.body).toEqual(unknown.body);
  });

  test("токен міняється на новий лише за справжнім refresh_token", async () => {
    const user = addUser();
    expect((await post("/auth/refresh", { refresh_token: `refresh-${user.id}` })).body.access_token).toBe(user.token);
    expect((await post("/auth/refresh", { refresh_token: "fake" })).status).toBe(401);
  });
});

describe("після Google", () => {
  test("людина завершує реєстрацію один раз", async () => {
    const user = addAuthUser("g@example.com", "", { full_name: "Ганна", avatar_url: "http://google/photo" });
    const who = { id: user.id, token: tokenOf(user.id), email: user.email };
    const response = await post("/auth/complete", { role: "user", name: "Ганна" }, who);
    expect(response.status).toBe(201);
    expect(response.body.account).toMatchObject({ name: "Ганна", avatar_url: "http://google/photo" });
    expect((await post("/auth/complete", { role: "shelter", name: "Ганна", city: "Л", address: "В", phone: "1" }, who)).status).toBe(409);
    expect(row("accounts", user.id).role).toBe("user");
  });
});

describe("«Змінити дані»", () => {
  test("людині досить імені, порожні телефон і місто стають null", async () => {
    const user = addUser();
    const { body } = await put("/account", { name: "Нове ім'я", phone: "", city: " " }, user);
    expect(body.account).toMatchObject({ name: "Нове ім'я", phone: null, city: null });
  });

  test("притулку потрібні ще телефон, місто й адреса", async () => {
    const who = addShelter();
    const form = { name: "Дім", phone: "+380 50 000 00 00", city: "Київ", address: "вул. Нова, 2", description: "Дбаємо" };
    expect((await put("/account", { ...form, phone: "" }, who)).status).toBe(400);
    expect((await put("/account", form, who)).body.account).toMatchObject({ city: "Київ", address: "вул. Нова, 2", description: "Дбаємо" });
    expect((await get("/auth/me", who)).body.account.name).toBe("Дім");
  });

  test("зміна даних не скасовує затвердження притулку", async () => {
    const who = addShelter();
    await put("/account", { name: "Дім", phone: "1", city: "Київ", address: "вул. Нова, 2" }, who);
    expect(row("shelters", who.id).status).toBe("approved");
  });
});
