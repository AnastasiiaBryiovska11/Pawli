// Решта сторінок: головна, притулки, сторінка людини, «Змінити дані», тварини в адміна, повернення від Google.
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { AdminAnimal, PublicUser, ShelterListItem } from "../../frontend/src/types";
import { callsTo, fail } from "./helpers/fakeApi";
import { address, admin, animal, openSite, shelter, user } from "./helpers/testSite";

const home: ShelterListItem = {
  id: "shelter-1", name: "Теплий дім", city: "Львів", address: "вул. Прикладна, 1", phone: "+380 50 000 00 00", email: "dim@example.com",
  description: "Дбаємо про котів", avatar_url: null, species: ["cat", "dog"],
};

describe("головна", () => {
  test("показує тварин і затверджені притулки", async () => {
    openSite("/", null, { "GET /animals": [animal], "GET /shelters": [home] });
    expect(await screen.findByText("Мурка")).toBeVisible();
    expect(await screen.findByText("Собаки й коти")).toBeVisible();
    expect(screen.getByRole("link", { name: "Переглянути притулок" })).toHaveAttribute("href", "/shelters/shelter-1");
  });

  test("у ряду не більше 12 тварин", async () => {
    const list = Array.from({ length: 15 }, (_, i) => ({ ...animal, id: i + 1, name: `Кіт ${i + 1}` }));
    openSite("/", null, { "GET /animals": list });
    expect(await screen.findByText("Кіт 12")).toBeVisible();
    expect(screen.queryByText("Кіт 13")).toBeNull();
  });

  test("порожня база: замість карток пояснення", async () => {
    openSite("/");
    expect(await screen.findByText("Поки що тут нікого немає.")).toBeVisible();
    expect(await screen.findByText(/щойно їх затвердить адміністратор/)).toBeVisible();
  });

  test("стрілочка вмикається, коли є куди гортати", async () => {
    openSite("/", null, { "GET /animals": [animal] });
    const row = (await screen.findByText("Мурка")).closest("ul")!;
    const arrows = within(row.parentElement!);
    expect(arrows.getByRole("button", { name: "Далі" })).toBeDisabled();
    // jsdom не малює сторінку, тому ширину кажемо самі: видно 300 пікселів із 900
    Object.defineProperties(row, { clientWidth: { value: 300 }, scrollWidth: { value: 900 } });
    row.scrollBy = jest.fn();
    fireEvent.scroll(row);
    expect(arrows.getByRole("button", { name: "Назад" })).toBeDisabled();
    fireEvent.click(arrows.getByRole("button", { name: "Далі" }));
    expect(row.scrollBy).toHaveBeenCalledWith({ left: 300 });
    // Дійшли до кінця: далі нікуди, назад можна
    row.scrollLeft = 600;
    fireEvent.scroll(row);
    expect(arrows.getByRole("button", { name: "Далі" })).toBeDisabled();
    expect(arrows.getByRole("button", { name: "Назад" })).toBeEnabled();
  });
});

describe("притулки й люди", () => {
  test("список притулків веде на сторінку притулку з контактами і тваринами", async () => {
    const person = openSite("/shelters", null, {
      "GET /shelters": [home], "GET /shelters/shelter-1": home, "GET /animals?shelter=shelter-1": [animal],
    });
    await person.click(await screen.findByRole("link", { name: "Теплий дім" }));
    expect(await screen.findByRole("heading", { name: "Притулок «Теплий дім»" })).toBeVisible();
    expect(screen.getByRole("link", { name: "+380 50 000 00 00" })).toHaveAttribute("href", "tel:+380500000000");
    expect(screen.getByRole("link", { name: "dim@example.com" })).toBeVisible();
    expect(await screen.findByText("Мурка")).toBeVisible();
  });

  test("незатверджений притулок: текст помилки від backend", async () => {
    openSite("/shelters/x", null, { "GET /shelters/x": fail(404, "Притулок не знайдено") });
    expect(await screen.findByText("Притулок не знайдено")).toBeVisible();
  });

  test("сторінка людини: ім'я, місто і її тварини", async () => {
    const person: PublicUser = { id: "user-2", name: "Олена", city: "Київ", avatar_url: null };
    openSite("/users/user-2", null, { "GET /users/user-2": person, "GET /animals?shelter=user-2": [] });
    expect(await screen.findByRole("heading", { name: "Олена" })).toBeVisible();
    expect(screen.getByText("Київ")).toBeVisible();
    expect(await screen.findByText("Зараз тут немає тварин, які шукають дім.")).toBeVisible();
  });
});

describe("«Змінити дані»", () => {
  test("людина: зміни надсилаються, відкривається кабінет із новим ім'ям", async () => {
    const person = openSite("/account/edit", user, {
      "PUT /account": { account: { ...user, name: "Марта Коваль" }, new_user: null },
    });
    const name = await screen.findByLabelText("Ім’я");
    expect(name).toHaveValue("Марта");
    // Адреса є лише в притулку
    expect(screen.queryByLabelText("Адреса")).toBeNull();
    await person.clear(name);
    await person.type(name, "Марта Коваль");
    await person.click(screen.getByRole("button", { name: "Зберегти" }));
    await waitFor(() => expect(address()).toBe("/account"));
    expect((callsTo("PUT /account")[0].body as FormData).get("name")).toBe("Марта Коваль");
    expect(await screen.findByRole("heading", { name: /Марта Коваль/ })).toBeVisible();
  });

  test("притулок: backend відмовив, видно причину, форма лишається", async () => {
    const person = openSite("/account/edit", shelter, { "PUT /account": fail(400, "Вкажи адресу") });
    expect(await screen.findByLabelText("Адреса")).toHaveValue("вул. Прикладна, 1");
    await person.click(screen.getByRole("button", { name: "Зберегти" }));
    expect(await screen.findByText("Вкажи адресу")).toBeVisible();
    expect(address()).toBe("/account/edit");
  });
});

describe("тварини в кабінеті адміна", () => {
  const list = Array.from({ length: 25 }, (_, i) => ({
    ...animal, id: i + 1, name: `Кіт ${i + 1}`, created_at: "2026-12-20T10:00:00Z",
  })) as AdminAnimal[];

  test("спершу 20, «Показати ще» додає решту", async () => {
    const person = openSite("/admin/animals", admin, { "GET /admin/animals": list });
    await screen.findByText("Кіт 1");
    expect(screen.queryByText("Кіт 21")).toBeNull();
    await person.click(screen.getByRole("button", { name: "Показати ще" }));
    expect(screen.getByText("Кіт 25")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Показати ще" })).toBeNull();
  });

  test("«Приховати» надсилає запит і змінює кнопку", async () => {
    const person = openSite("/admin/animals", admin, {
      "GET /admin/animals": list.slice(0, 1), "PUT /admin/animals/1": { ...list[0], status: "hidden" },
    });
    await person.click(await screen.findByRole("button", { name: "Приховати" }));
    expect(await screen.findByRole("button", { name: "Показати" })).toBeVisible();
    expect(callsTo("PUT /admin/animals/1")[0].body).toEqual({ hidden: true });
  });

  test("пошук без результату", async () => {
    const person = openSite("/admin/animals", admin, { "GET /admin/animals": list.slice(0, 2) });
    await screen.findByText("Кіт 1");
    await person.type(screen.getByPlaceholderText("Ім'я або власник"), "рекс");
    expect(screen.getByText("Таких тварин немає.")).toBeVisible();
  });
});

describe("повернення від Google", () => {
  const url = "/auth/callback?code=abc";
  const finish = "POST /auth/google/finish";

  test("знайома людина: код і секрет міняються на вхід", async () => {
    sessionStorage.setItem("pawli-google", "secret");
    openSite(url, null, {
      [finish]: { session: { access_token: "t", refresh_token: "r" }, account: user, new_user: null },
    });
    await waitFor(() => expect(address()).toBe("/account"));
    expect(callsTo(finish)[0].body).toEqual({ code: "abc", verifier: "secret" });
    // Секрет одноразовий
    expect(sessionStorage.getItem("pawli-google")).toBeNull();
  });

  test("без секрету вхід не починається", async () => {
    openSite(url);
    expect(await screen.findByText("Вхід через Google не завершено. Спробуй ще раз.")).toBeVisible();
    expect(callsTo(finish)).toHaveLength(0);
  });
});
