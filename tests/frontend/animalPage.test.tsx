// Сторінка тварини: дані й кнопка запиту, яка залежить від того, хто дивиться.
import { screen } from "@testing-library/react";
import type { Account, Animal } from "../../frontend/src/types";
import { fail } from "./helpers/fakeApi";
import { animal, application, openSite, shelter, user } from "./helpers/testSite";

const open = (data: Partial<Animal> = {}, who: Account | null = null, api = {}) =>
  openSite("/animals/7", who, { "GET /animals/7": { ...animal, ...data }, ...api });
const applyLink = () => screen.findByRole("link", { name: "Подати запит на усиновлення" });
const title = () => screen.findByRole("heading", { name: "Мурка" });

test("показує дані, «Не вказано» замість null і умови передачі, якщо вони є", async () => {
  open({ transfer_terms: "Сітки на вікнах" });
  await title();
  expect(screen.getByText("Ладнає з тваринами").nextSibling).toHaveTextContent("Не вказано");
  expect(screen.getByText("Ладнає з дітьми").nextSibling).toHaveTextContent("Ні");
  expect(screen.getByText("Сітки на вікнах")).toBeVisible();
});

describe("кнопка запиту", () => {
  test("гостя веде на вхід", async () => {
    open();
    expect(await applyLink()).toHaveAttribute("href", "/login");
  });

  test("людину веде на форму", async () => {
    open({}, user);
    expect(await applyLink()).toHaveAttribute("href", "/animals/7/apply");
  });

  test("запит уже надіслано: замість кнопки нагадування", async () => {
    open({}, user, { "GET /account/applications": [application] });
    expect(await screen.findByText("Твій запит уже надіслано")).toBeVisible();
  });

  test("після відмови запит можна подати ще раз", async () => {
    open({}, user, { "GET /account/applications": [{ ...application, status: { id: 6, name: "Відхилено" } }] });
    expect(await applyLink()).toBeVisible();
  });

  test("тварину зарезервовано: запити не приймають", async () => {
    open({ status: "reserved" });
    expect(await screen.findByText("Зараз запити не приймають")).toBeVisible();
  });

  test.each([
    ["притулок", shelter, animal.owner],
    ["власник тварини", user, { id: user.id, name: user.name, city: null, role: "user" as const }],
  ])("%s кнопки не бачить", async (_name, who, owner) => {
    open({ owner }, who);
    await title();
    // Дзвіночок з'являється, коли сайт уже дізнався, хто ввійшов
    await screen.findByRole("button", { name: "Сповіщення" });
    expect(screen.queryByText("Подати запит на усиновлення")).toBeNull();
  });
});

test("такої тварини немає: пояснення замість порожньої сторінки", async () => {
  openSite("/animals/99", shelter, { "GET /animals/99": fail(404, "Тварину не знайдено") });
  expect(await screen.findByText("Тварину не знайдено")).toBeVisible();
});
