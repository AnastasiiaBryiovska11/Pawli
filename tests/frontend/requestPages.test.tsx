// Запит на усиновлення очима людини і власника, звіт про адаптацію.
import { screen, waitFor } from "@testing-library/react";
import type { ApplicationDetails } from "../../frontend/src/types";
import { callsTo, fail } from "./helpers/fakeApi";
import { address, animal, answers, application, openSite, shelter, user } from "./helpers/testSite";

describe("форма запиту", () => {
  const api = { "GET /animals/7": animal, "POST /applications": { id: 5 } };

  test("ім'я і телефон підставлено, запит надіслано", async () => {
    const person = openSite("/animals/7/apply", user, api);
    expect(await screen.findByLabelText("Твоє ім’я")).toHaveValue("Марта");
    await person.type(screen.getByLabelText("Чому ти хочеш забрати цю тварину?"), "Люблю котів");
    await person.type(screen.getByLabelText("Коли тобі зручно познайомитися?"), "Субота");
    await person.click(screen.getByRole("checkbox"));
    await person.click(screen.getByRole("button", { name: "Надіслати запит" }));
    await waitFor(() => expect(address()).toBe("/request-sent"));
    expect(callsTo("POST /applications")[0].body).toEqual({ animal_id: 7, motivation: "Люблю котів", preferred_time: "Субота" });
    // Дані акаунта не змінилися, тому зайвого запиту немає
    expect(callsTo("PUT /account")).toHaveLength(0);
  });

  test("без згоди на передачу даних запит не йде", async () => {
    const person = openSite("/animals/7/apply", user, api);
    await person.type(await screen.findByLabelText("Чому ти хочеш забрати цю тварину?"), "Люблю котів");
    await person.type(screen.getByLabelText("Коли тобі зручно познайомитися?"), "Субота");
    await person.click(screen.getByRole("button", { name: "Надіслати запит" }));
    expect(callsTo("POST /applications")).toHaveLength(0);
  });

  test("новий телефон спершу зберігається в акаунті", async () => {
    const person = openSite("/animals/7/apply", { ...user, phone: null }, { ...api, "PUT /account": { account: user, new_user: null } });
    await person.type(await screen.findByLabelText("Телефон"), "+380671234567");
    await person.type(screen.getByLabelText("Чому ти хочеш забрати цю тварину?"), "Люблю котів");
    await person.type(screen.getByLabelText("Коли тобі зручно познайомитися?"), "Субота");
    await person.click(screen.getByRole("checkbox"));
    await person.click(screen.getByRole("button", { name: "Надіслати запит" }));
    await waitFor(() => expect(address()).toBe("/request-sent"));
    expect(callsTo("PUT /account")[0].body).toEqual({ name: "Марта", phone: "+380671234567", city: "Львів" });
  });

  test("притулок форму не відкриє: його повертає на сторінку тварини", async () => {
    openSite("/animals/7/apply", shelter, api);
    await waitFor(() => expect(address()).toBe("/animals/7"));
  });
});

describe("сторінка власника", () => {
  const request: ApplicationDetails = {
    ...application, motivation: "Люблю котів", preferred_time: "Субота", answers,
    user: { id: "user-1", name: "Марта", phone: "+380 67 123 45 67", city: "Львів", email: "marta@example.com" },
    history: [{ id: 1, changed_at: "2026-12-20T10:00:00Z", status: { name: "Новий" } }],
  };
  const open = (data: Partial<ApplicationDetails> = {}) =>
    openSite("/account/requests/5", shelter, { "GET /account/requests/5": { ...request, ...data }, "PUT /account/requests/5": request });

  test("видно контакти, відсоток, відповіді та історію", async () => {
    open();
    expect(await screen.findByText("marta@example.com")).toBeVisible();
    expect(screen.getByText("Збіг 92%")).toBeVisible();
    expect(screen.getByText("Квартира")).toBeVisible();
    expect(screen.getByText("20 грудня: новий")).toBeVisible();
  });

  test("знайомство потребує часу", async () => {
    const person = open();
    await person.click(await screen.findByRole("button", { name: "Знайомство" }));
    await person.click(screen.getByRole("button", { name: "Зберегти" }));
    expect(callsTo("PUT /account/requests/5")).toHaveLength(0);
    expect(screen.getByLabelText("Коли знайомство")).toBeInvalid();
  });

  test("схвалення надсилає статус 4", async () => {
    const person = open();
    await person.click(await screen.findByRole("button", { name: "Схвалено" }));
    await person.click(screen.getByRole("button", { name: "Зберегти" }));
    await waitFor(() => expect(callsTo("PUT /account/requests/5")[0].body).toEqual({ status_id: 4, meeting_at: null, owner_comment: "" }));
  });

  test("відмова: спершу попередження, потім статус 6", async () => {
    const person = open();
    await person.click(await screen.findByRole("button", { name: "Відхилити запит" }));
    expect(screen.getByText(/Повернути його потім не можна/)).toBeVisible();
    await person.click(screen.getByRole("button", { name: "Відхилити" }));
    await waitFor(() => expect(callsTo("PUT /account/requests/5")[0].body).toMatchObject({ status_id: 6 }));
  });

  test("завершений запит змінити не можна, під ним видно звіти", async () => {
    open({
      status: { id: 5, name: "Усиновлено" },
      reports: [{ id: 1, mood: 4, description: "Спить на дивані", photo_url: null, created_at: "2026-12-25T10:00:00Z" }],
    });
    expect(await screen.findByText(/змінити його вже не можна/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Зберегти" })).toBeNull();
    expect(screen.getByText("25 грудня, добре")).toBeVisible();
  });
});

describe("звіт про адаптацію", () => {
  const adopted = { ...application, status: { id: 5, name: "Усиновлено" } };

  test("настрій і текст ідуть формою, потім відкривається кабінет", async () => {
    const person = openSite("/account/applications/5/report", user, {
      "GET /account/applications/5": adopted, "POST /account/applications/5/reports": adopted,
    });
    await person.click(await screen.findByLabelText("Добре"));
    await person.type(screen.getByLabelText("Що нового?"), "Спить на дивані");
    await person.click(screen.getByRole("button", { name: "Надіслати звіт" }));
    await waitFor(() => expect(address()).toBe("/account"));
    const form = callsTo("POST /account/applications/5/reports")[0].body as FormData;
    expect([form.get("mood"), form.get("description")]).toEqual(["4", "Спить на дивані"]);
  });

  test("до усиновлення форми немає", async () => {
    openSite("/account/applications/5/report", user, { "GET /account/applications/5": application });
    expect(await screen.findByText(/коли тварину вже усиновлено/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Надіслати звіт" })).toBeNull();
  });

  test("чужий запит: «Запит не знайдено»", async () => {
    openSite("/account/applications/5/report", user, { "GET /account/applications/5": fail(404, "Запит не знайдено") });
    expect(await screen.findByText("Запит не знайдено")).toBeVisible();
  });
});
