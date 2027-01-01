// Захищеність: хто і що може відкрити. Усі перевірки робить backend, бо сторінку в браузері можна обійти.
import { addAuthUser, insertRow, resetDb, type Row, tables, tokenOf } from "./helpers/fakeSupabase";
import {
  addAdmin, addAnimal, addApplication, addShelter, addUser, animalRow, get, type Person, post, put, row,
} from "./helpers/testData";

let owner: Person; // притулок, якому належать тварина і запит на неї
let otherShelter: Person;
let author: Person; // людина, яка подала запит
let otherUser: Person;
let admin: Person;
let animal: Row;
let application: Row;

beforeEach(() => {
  resetDb();
  owner = addShelter();
  otherShelter = addShelter({ name: "Чужий притулок" });
  author = addUser({ name: "Марта" });
  otherUser = addUser();
  admin = addAdmin();
  animal = addAnimal(owner);
  application = addApplication(author, animal);
});

const closedForGuest = [
  "/auth/me", "/match", "/account/applications", "/account/applications/1", "/account/requests", "/account/requests/1",
  "/account/animals", "/account/animals/1", "/account/notifications", "/account/answers",
  "/admin/stats", "/admin/shelters", "/admin/animals",
];

describe("гість", () => {
  test.each(closedForGuest)("GET %s - 401", async (url) => {
    expect((await get(url)).status).toBe(401);
  });

  test("не може нічого змінити", async () => {
    expect((await post("/applications", { animal_id: animal.id, motivation: "Хочу", preferred_time: "Субота" })).status).toBe(401);
    expect((await post("/account/animals", animalRow)).status).toBe(401);
    expect((await put("/account", { name: "Хтось" })).status).toBe(401);
  });

  test("вигаданий токен - 401", async () => {
    expect((await get("/account/animals", { id: "x", email: "", token: "fake" })).status).toBe(401);
  });
});

test("хто ввійшов через Google, але не завершив реєстрацію, у кабінет не потрапить - 403", async () => {
  const user = addAuthUser("new@example.com", "", { full_name: "Нова Людина" });
  const who = { id: user.id, token: tokenOf(user.id), email: user.email };
  expect((await get("/account/animals", who)).status).toBe(403);
  expect((await get("/auth/me", who)).body).toEqual({ account: null, new_user: { name: "Нова Людина", email: "new@example.com" } });
});

describe("кабінет адміна", () => {
  test.each(["/admin/stats", "/admin/shelters", "/admin/animals"])("GET %s: людині й притулку 403, адміну 200", async (url) => {
    expect((await get(url, author)).status).toBe(403);
    expect((await get(url, owner)).status).toBe(403);
    expect((await get(url, admin)).status).toBe(200);
  });

  test("притулок не може затвердити сам себе", async () => {
    const pending = addShelter({}, "pending");
    expect((await put(`/admin/shelters/${pending.id}`, { status: "approved" }, pending)).status).toBe(403);
    expect(row("shelters", pending.id).status).toBe("pending");
  });

  test("людина не може приховати чужу тварину", async () => {
    expect((await put(`/admin/animals/${animal.id}`, { hidden: true }, otherUser)).status).toBe(403);
    expect(animal.status).toBe("available");
  });
});

describe("чужі запити на усиновлення", () => {
  test("автор бачить свій запит, інша людина ні", async () => {
    expect((await get(`/account/applications/${application.id}`, author)).status).toBe(200);
    expect((await get(`/account/applications/${application.id}`, otherUser)).status).toBe(404);
    expect((await get("/account/applications", otherUser)).body).toEqual([]);
  });

  test("притулок бачить запити лише на своїх тварин", async () => {
    expect((await get("/account/requests", owner)).body).toHaveLength(1);
    expect((await get("/account/requests", otherShelter)).body).toEqual([]);
    expect((await get(`/account/requests/${application.id}`, otherShelter)).status).toBe(404);
  });

  test("адмін контактів і мотивації із запиту теж не бачить", async () => {
    expect((await get(`/account/requests/${application.id}`, admin)).status).toBe(404);
  });

  test("вирішує лише власник тварини: ні чужий притулок, ні сам автор", async () => {
    const decision = { status_id: 4 };
    expect((await put(`/account/requests/${application.id}`, decision, otherShelter)).status).toBe(404);
    expect((await put(`/account/requests/${application.id}`, decision, author)).status).toBe(404);
    expect(application.status_id).toBe(1);
  });
});

describe("чужі тварини", () => {
  test("відкрити для редагування чи змінити не можна", async () => {
    expect((await get(`/account/animals/${animal.id}`, otherShelter)).status).toBe(404);
    const form = { ...animalRow, breed: "", color: "", name: "Украдений", vaccinated: "true", sterilized: "true", indoor: "true",
      trained: "true", good_with_children: "true", good_with_pets: "true", has_special_needs: "false" };
    expect((await put(`/account/animals/${animal.id}`, form, otherShelter)).status).toBe(404);
    expect(animal.name).toBe("Барні");
    // Власник із тією самою формою може
    expect((await put(`/account/animals/${animal.id}`, form, owner)).status).toBe(200);
    expect(animal.name).toBe("Украдений");
  });
});

describe("підроблені поля у формі", () => {
  test("автор запиту береться з токена, а не з форми", async () => {
    const form = { animal_id: animal.id, motivation: "Хочу", preferred_time: "Субота", user_id: author.id, status_id: 5 };
    const { body } = await post("/applications", form, otherUser);
    expect(row("applications", body.id)).toMatchObject({ user_id: otherUser.id, status_id: 1 });
  });

  test("роль через «Змінити дані» не змінюється", async () => {
    const response = await put("/account", { name: "Марта", role: "admin" }, author);
    expect(response.status).toBe(200);
    expect(response.body.account.role).toBe("user");
    expect(row("accounts", author.id).role).toBe("user");
  });

  test("зареєструватися адміном не можна, навіть коли всі інші поля правильні", async () => {
    const form = { role: "admin", name: "Хакер", city: "Львів", address: "вул. Нова, 1", phone: "+380 50 000 00 00" };
    expect((await post("/auth/register", { ...form, email: "h@example.com", password: "password1" })).status).toBe(400);
    const google = addAuthUser("g@example.com");
    const who = { id: google.id, token: tokenOf(google.id), email: google.email };
    expect((await post("/auth/complete", form, who)).status).toBe(400);
    expect(tables.accounts.filter((a) => a.role === "admin")).toHaveLength(1); // лише той, кого створив цей файл
  });
});

test("чужі сповіщення не видно і не можна позначити прочитаними", async () => {
  const note = insertRow("notifications", { account_id: owner.id, application_id: application.id, type: "new_request" });
  expect((await get("/account/notifications", otherShelter)).body).toEqual([]);
  await put(`/account/notifications/${note.id}/read`, {}, otherShelter);
  await put("/account/notifications/read", {}, otherShelter);
  expect(note.is_read).toBe(false);
});

test("публічна сторінка людини не показує телефону й пошти", async () => {
  const { body } = await get(`/users/${author.id}`);
  expect(body).toEqual({ id: author.id, name: "Марта", city: "Львів", avatar_url: null });
  // Притулок і адмін за цією адресою не відкриваються
  expect((await get(`/users/${owner.id}`)).status).toBe(404);
  expect((await get(`/users/${admin.id}`)).status).toBe(404);
});

test("несподівана помилка не показує подробиць бази", async () => {
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  const saved = tables.species;
  delete tables.species;
  const response = await get("/species");
  tables.species = saved;
  expect(response.status).toBe(500);
  expect(response.body).toEqual({ error: "Помилка сервера" });
  log.mockRestore();
});
