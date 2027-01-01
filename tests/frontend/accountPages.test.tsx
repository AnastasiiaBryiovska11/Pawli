// Кабінети: запити людини, дзвіночок, форма тварини, затвердження притулків.
import { screen, waitFor, within } from "@testing-library/react";
import type { AdminShelter, Application, Notification } from "../../frontend/src/types";
import { callsTo, fail } from "./helpers/fakeApi";
import { address, admin, animal, answers, application, openSite, shelter, user } from "./helpers/testSite";

test("«Мої запити»: що зараз із кожним запитом", async () => {
  const list: Application[] = [
    { ...application, id: 1 },
    { ...application, id: 2, status: { id: 3, name: "Знайомство призначено" }, meeting_at: "2027-01-09T10:00:00Z" },
    { ...application, id: 3, status: { id: 5, name: "Усиновлено" } },
    { ...application, id: 4, status: { id: 6, name: "Відхилено" }, owner_comment: "Вже знайшли дім" },
  ];
  openSite("/account", user, { "GET /account/applications": list });
  expect(await screen.findByText("Притулок ще не відповів на твій запит")).toBeVisible();
  expect(screen.getByText(/^Субота, 9 січня/)).toBeVisible();
  expect(screen.getByText("Коментар: Вже знайшли дім")).toBeVisible();
  // Звіт можна надіслати лише після усиновлення
  expect(screen.getAllByRole("link", { name: "Розповісти, як справи" })).toHaveLength(1);
});

test("«Мої відповіді»: показує підбір або пропонує його пройти", async () => {
  openSite("/account", user, { "GET /account/answers": answers });
  expect(await screen.findByRole("link", { name: "Змінити відповіді" })).toHaveAttribute("href", "/match/questions");
});

describe("запити в кабінеті притулку", () => {
  const list: Application[] = [
    { ...application, id: 1 },
    { ...application, id: 2, status: { id: 5, name: "Усиновлено" }, user: { id: "user-2", name: "Олена" }, match_percent: null },
  ];

  test("видно, хто хоче забрати тварину, і відсоток збігу", async () => {
    openSite("/account", shelter, { "GET /account/requests": list });
    expect(await screen.findByText("Марта хоче забрати")).toBeVisible();
    expect(screen.getByText("Новий дім: Олена")).toBeVisible();
    // В Олени підбору немає, тому збіг лише один
    expect(screen.getAllByText(/^Збіг/).map((item) => item.textContent)).toEqual(["Збіг 92%"]);
    expect(screen.getAllByRole("link", { name: "Відкрити запит" })[0]).toHaveAttribute("href", "/account/requests/1");
  });

  test("фільтр за статусом", async () => {
    const person = openSite("/account", shelter, { "GET /account/requests": list });
    await person.click(await screen.findByRole("button", { name: "Усиновлено" }));
    expect(screen.queryByText("Марта хоче забрати")).toBeNull();
    expect(screen.getByText("Новий дім: Олена")).toBeVisible();
    await person.click(screen.getByRole("button", { name: "На розгляді" }));
    expect(screen.getByText("Запитів із таким статусом немає.")).toBeVisible();
  });
});

describe("дзвіночок", () => {
  const note: Notification = {
    id: 1, type: "new_request", is_read: false, created_at: "2026-12-20T10:00:00Z", status: null,
    application: { id: 5, user: { name: "Марта" }, animal: { name: "Мурка" } },
  };
  const read = { ...note, id: 2, is_read: true };

  test("показує кількість непрочитаних, «Прочитати всі» її прибирає", async () => {
    const person = openSite("/account", shelter, {
      "GET /account/notifications": [note, read], "PUT /account/notifications/read": [{ ...note, is_read: true }, read],
    });
    await person.click(await screen.findByRole("button", { name: "Сповіщення, непрочитаних: 1" }));
    expect(screen.getAllByText("Марта хоче забрати тварину «Мурка»")).toHaveLength(2);
    await person.click(screen.getByRole("button", { name: "Прочитати всі" }));
    expect(await screen.findByRole("button", { name: "Сповіщення" })).toBeVisible();
  });

  test("сповіщення веде до запиту й стає прочитаним", async () => {
    const person = openSite("/account", shelter, {
      "GET /account/notifications": [note], "PUT /account/notifications/1/read": [{ ...note, is_read: true }],
      "GET /account/requests/5": fail(404, "Запит не знайдено"),
    });
    await person.click(await screen.findByRole("button", { name: /непрочитаних/ }));
    await person.click(screen.getByRole("link", { name: /Марта хоче забрати/ }));
    expect(address()).toBe("/account/requests/5");
    expect(callsTo("PUT /account/notifications/1/read")).toHaveLength(1);
  });

  test("Escape закриває список", async () => {
    const person = openSite("/account", user);
    await person.click(await screen.findByRole("button", { name: "Сповіщення" }));
    expect(screen.getByText("Поки що нічого нового.")).toBeVisible();
    await person.keyboard("{Escape}");
    expect(screen.queryByText("Поки що нічого нового.")).toBeNull();
  });
});

describe("форма тварини", () => {
  test("нова тварина: порожня форма не надсилається", async () => {
    const person = openSite("/account/animals/new", shelter);
    await person.click(await screen.findByRole("button", { name: "Зберегти тварину" }));
    expect(screen.getByLabelText("Ім’я")).toBeInvalid();
    expect(callsTo("POST /account/animals")).toHaveLength(0);
  });

  const saved = { ...animal, photos: [{ id: 1, url: "main.jpg" }, { id: 2, url: "other.jpg" }] };
  const open = () => openSite("/account/animals/7", shelter, { "GET /account/animals/7": saved, "PUT /account/animals/7": saved });

  test("редагування: поля заповнено, зміни й прибране фото надсилаються", async () => {
    const person = open();
    const name = await screen.findByLabelText("Ім’я");
    expect(name).toHaveValue("Мурка");
    // null у базі - це «Не знаю»
    const pets = within(screen.getByRole("group", { name: "Ладнає з тваринами" }));
    expect(pets.getByLabelText("Не знаю")).toBeChecked();

    await person.clear(name);
    await person.type(name, "Муся");
    await person.click(screen.getByRole("button", { name: "Прибрати фото" }));
    await person.click(screen.getByRole("button", { name: /Зберегти/ }));
    await waitFor(() => expect(address()).toBe("/account/animals"));
    const form = callsTo("PUT /account/animals/7")[0].body as FormData;
    expect([form.get("name"), form.get("good_with_pets"), form.getAll("removed_photos")]).toEqual(["Муся", "unknown", ["2"]]);
  });

  test("інших фото можна взяти не більше 5", async () => {
    const person = open();
    const files = [1, 2, 3, 4, 5].map((n) => new File(["фото"], `${n}.png`, { type: "image/png" }));
    await person.upload(await screen.findByLabelText("Додати інші фото"), files);
    // Одне фото вже збережено, тому з п'яти взято чотири
    expect(screen.getByText("Можна додати до 5 фото, решту не взяли")).toBeVisible();
    expect(screen.getAllByRole("button", { name: "Прибрати фото" })).toHaveLength(5);
  });
});

describe("притулки в кабінеті адміна", () => {
  const item: AdminShelter = {
    id: "s1", name: "Нова лапка", city: "Луцьк", address: "вул. Тестова, 7", phone: "+380 50 000 00 00", email: "l@example.com",
    avatar_url: null, status: "pending", created_at: "2026-12-30T10:00:00Z", animals_count: 0,
  };
  const list = [item, { ...item, id: "s2", name: "Теплий дім", city: "Львів", status: "approved", animals_count: 3 }];
  const row = async (name: string) => within((await screen.findByRole("heading", { name })).closest("li")!);

  test("«Затвердити» змінює статус і кнопки", async () => {
    const person = openSite("/admin/shelters", admin, {
      "GET /admin/shelters": list, "PUT /admin/shelters/s1": { id: "s1", status: "approved" },
    });
    const shelterRow = await row("Нова лапка");
    await person.click(shelterRow.getByRole("button", { name: "Затвердити" }));
    expect(await shelterRow.findByText("Затверджено")).toBeVisible();
    expect(shelterRow.getByRole("button", { name: "Заблокувати" })).toBeVisible();
    expect(callsTo("PUT /admin/shelters/s1")[0].body).toEqual({ status: "approved" });
  });

  test("не вдалося: видно помилку, статус лишається", async () => {
    const person = openSite("/admin/shelters", admin, {
      "GET /admin/shelters": list, "PUT /admin/shelters/s1": fail(500, "Помилка сервера"),
    });
    const shelterRow = await row("Нова лапка");
    await person.click(shelterRow.getByRole("button", { name: "Затвердити" }));
    expect(await screen.findByText("Помилка сервера")).toBeVisible();
    expect(shelterRow.getByText("Чекає")).toBeVisible();
  });

  test("пошук і фільтр за статусом", async () => {
    const person = openSite("/admin/shelters", admin, { "GET /admin/shelters": list });
    await row("Нова лапка");
    await person.type(screen.getByRole("searchbox"), "льв");
    expect(screen.queryByText("Нова лапка")).toBeNull();
    expect(screen.getByText("Теплий дім")).toBeVisible();
    await person.click(screen.getByRole("button", { name: "Чекають" }));
    expect(screen.getByText("Таких притулків немає.")).toBeVisible();
  });
});
