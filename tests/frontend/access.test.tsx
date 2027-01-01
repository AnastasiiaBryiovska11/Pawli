// Хто які сторінки бачить: RequireAccount, вхід, реєстрація.
import { screen, waitFor } from "@testing-library/react";
import { callsTo, fail } from "./helpers/fakeApi";
import { address, admin, openSite, shelter, user } from "./helpers/testSite";

test.each(["/account", "/account/edit", "/account/animals/new", "/animals/7/apply", "/admin", "/admin/shelters"])(
  "гостя зі сторінки %s веде на вхід",
  async (url) => {
    openSite(url);
    await waitFor(() => expect(address()).toBe("/login"));
  },
);

test.each([["людину", user], ["притулок", shelter]])("з кабінету адміна %s повертає у свій кабінет", async (_name, who) => {
  openSite("/admin/shelters", who);
  await waitFor(() => expect(address()).toBe("/account"));
});

test("адміна зі звичайного кабінету веде в кабінет адміна", async () => {
  openSite("/account", admin);
  await waitFor(() => expect(address()).toBe("/admin"));
  expect(await screen.findByRole("heading", { name: "Pawli зараз" })).toBeVisible();
});

test("хто не завершив реєстрацію після Google, потрапляє на неї", async () => {
  openSite("/account", { account: null, new_user: { name: "Ганна", email: "g@example.com" } });
  expect(await screen.findByRole("heading", { name: "Заверши реєстрацію" })).toBeVisible();
  expect(screen.getByLabelText("Ім’я")).toHaveValue("Ганна");
  expect(screen.queryByLabelText("Пароль")).toBeNull();
});

test("невідома адреса: сторінка «не знайдено»", async () => {
  openSite("/nothing");
  expect(await screen.findByRole("heading", { level: 1 })).toBeVisible();
  expect(address()).toBe("/nothing");
});

describe("вхід", () => {
  const session = { access_token: "token", refresh_token: "refresh" };

  test("правильні дані: відкривається кабінет, токени збережено", async () => {
    const person = openSite("/login", null, { "POST /auth/login": { account: user, new_user: null, session } });
    await person.type(screen.getByLabelText("Пошта"), "marta@example.com");
    await person.type(screen.getByLabelText("Пароль"), "password1");
    await person.click(screen.getByRole("button", { name: "Увійти" }));
    await waitFor(() => expect(address()).toBe("/account"));
    expect(callsTo("POST /auth/login")[0].body).toEqual({ email: "marta@example.com", password: "password1" });
    expect(JSON.parse(localStorage.getItem("pawli-session")!)).toEqual(session);
  });

  test("неправильний пароль: пояснення, людина лишається на сторінці", async () => {
    const person = openSite("/login", null, { "POST /auth/login": fail(401, "Неправильна пошта або пароль") });
    await person.type(screen.getByLabelText("Пошта"), "marta@example.com");
    await person.type(screen.getByLabelText("Пароль"), "password2");
    await person.click(screen.getByRole("button", { name: "Увійти" }));
    expect(await screen.findByText("Неправильна пошта або пароль")).toBeVisible();
    expect(address()).toBe("/login");
  });

  test("«Вийти» забуває токени", async () => {
    const person = openSite("/account", user);
    await person.click(await screen.findByRole("button", { name: "Вийти" }));
    await waitFor(() => expect(address()).toBe("/login"));
    expect(localStorage.getItem("pawli-session")).toBeNull();
  });
});

test("реєстрація притулку: додаткові поля з'являються, дані надсилаються", async () => {
  const person = openSite("/register", null, { "POST /auth/register": { account: shelter, new_user: null } });
  expect(screen.queryByLabelText("Адреса")).toBeNull();
  await person.click(screen.getByLabelText("Представляю притулок"));
  const form = { "Назва притулку": "Теплий дім", "Місто": "Львів", "Адреса": "вул. Прикладна, 1", "Телефон": "+380501234567",
    "Пошта": "dim@example.com", "Пароль": "password1" };
  for (const [label, value] of Object.entries(form)) await person.type(screen.getByLabelText(label), value);
  await person.click(screen.getByRole("button", { name: "Зареєструватися" }));
  await waitFor(() => expect(callsTo("POST /auth/register")).toHaveLength(1));
  expect(callsTo("POST /auth/register")[0].body).toEqual({
    role: "shelter", name: "Теплий дім", city: "Львів", address: "вул. Прикладна, 1", phone: "+380501234567",
    email: "dim@example.com", password: "password1",
  });
});
