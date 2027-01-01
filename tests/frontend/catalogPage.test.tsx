// Каталог і картка тварини: компоненти AnimalCard, MatchBadge, фільтри.
import { screen, waitFor, within } from "@testing-library/react";
import type { Animal } from "../../frontend/src/types";
import { callsTo, fail } from "./helpers/fakeApi";
import { address, animal, openSite, user } from "./helpers/testSite";

const card = async (name: string) => within((await screen.findByRole("heading", { name })).closest("article")!);

test("картка показує головне про тварину і веде на її сторінку", async () => {
  openSite("/animals", null, { "GET /animals?": [animal] });
  const murka = await card("Мурка");
  expect(murka.getByText("кішка, дівчинка")).toBeVisible();
  expect(murka.getByText(/роки|років/)).toHaveTextContent("Львів");
  expect(murka.getByRole("link", { name: /Мурка/ })).toHaveAttribute("href", "/animals/7");
  expect(murka.getByRole("link", { name: "Теплий дім" })).toHaveAttribute("href", "/shelters/shelter-1");
  expect(screen.getByText("1 тварина чекає на дім")).toBeVisible();
});

test("котик: відсоток на чужій тварині, «Моя» на своїй, нічого без підбору", async () => {
  const list: Animal[] = [
    { ...animal, id: 1, name: "Чужа", match: { percent: 92, not_for_children: true } },
    { ...animal, id: 2, name: "Власна", owner: { ...animal.owner, id: user.id, role: "user" } },
    { ...animal, id: 3, name: "Без підбору" },
  ];
  openSite("/animals", user, { "GET /animals?": list });
  const other = await card("Чужа");
  expect(other.getByText("92%")).toBeVisible();
  expect(other.getByText("Не підходить для дітей")).toBeVisible();
  const own = await card("Власна");
  await waitFor(() => expect(own.getByText("Моя")).toBeVisible());
  expect(own.queryByText(/%/)).toBeNull();
  const plain = await card("Без підбору");
  expect(plain.queryByText(/%|Моя/)).toBeNull();
});

test("фільтри потрапляють в адресу сторінки і в запит, «Скинути» лишає пошук", async () => {
  const api = {
    "GET /animals?": [animal], "GET /animals?species=dog": [], "GET /animals?species=dog,cat": [animal],
    "GET /animals?species=dog,cat&city=Київ": [], "GET /animals?species=dog,cat&city=Київ&search=М": [], "GET /animals?search=М": [animal],
  };
  const person = openSite("/animals", null, api);
  await person.click(await screen.findByLabelText("Собаки"));
  expect(await screen.findByText(/Нікого не знайдено/)).toBeVisible();
  await person.click(screen.getByLabelText("Коти"));
  await person.selectOptions(screen.getByLabelText("Місто"), "Київ");
  await person.type(screen.getByRole("searchbox"), "М");
  expect(address()).toBe("/animals?species=dog,cat&city=Київ&search=М");
  await person.click(screen.getByRole("button", { name: "Скинути фільтри" }));
  expect(address()).toBe("/animals?search=М");
  expect(screen.getByLabelText("Собаки")).not.toBeChecked();
  await waitFor(() => expect(callsTo("GET /animals?search=М")).toHaveLength(1));
});

test("на телефоні кнопка відкриває фільтри і показує, скільки їх вибрано", async () => {
  const person = openSite("/animals?species=dog&city=Львів", null, {
    "GET /animals?species=dog&city=Львів": [],
  });
  const button = await screen.findByRole("button", { name: "Фільтри: 2" });
  expect(button).toHaveAttribute("aria-expanded", "false");
  await person.click(button);
  expect(screen.getByRole("button", { name: "Сховати фільтри" })).toHaveAttribute("aria-expanded", "true");
});

test("посилання з фільтром відкриває вже відфільтрований каталог", async () => {
  openSite("/animals?species=cat&children=true", null, { "GET /animals?species=cat&children=true": [] });
  expect(await screen.findByLabelText("Коти")).toBeChecked();
  expect(screen.getByLabelText("Ладнає з дітьми")).toBeChecked();
});

test("помилка backend видна людині", async () => {
  openSite("/animals", null, { "GET /animals?": fail(500, "Помилка сервера") });
  expect(await screen.findByText("Помилка сервера")).toBeVisible();
});
