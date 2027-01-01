// Модульні тести підписів: українські відмінки, вік, тексти сповіщень.
import {
  formatAge, formatAnimalCount, formatNotification, formatOwner, formatPendingShelters, formatSpecies, formatSpeciesList,
  formatWaiting, toDateTimeInput, toSpeciesOptions,
} from "../../frontend/src/lib/format";
import { photoProblem } from "../../frontend/src/lib/photo";
import { questions } from "../../frontend/src/lib/questions";
import type { Notification } from "../../frontend/src/types";

test.each([
  [0, "0 тварин"], [1, "1 тварина"], [2, "2 тварини"], [5, "5 тварин"], [11, "11 тварин"], [12, "12 тварин"],
  [21, "21 тварина"], [22, "22 тварини"], [111, "111 тварин"],
])("відмінок для числа %i", (n, text) => {
  expect(formatAnimalCount(n)).toBe(text);
});

test("дієслово узгоджується з числом", () => {
  expect(formatWaiting(1)).toBe("1 тварина чекає на дім");
  expect(formatWaiting(3)).toBe("3 тварини чекають на дім");
  expect(formatPendingShelters(1)).toBe("1 новий притулок чекає на затвердження");
  expect(formatPendingShelters(5)).toBe("5 нових притулків чекають на затвердження");
});

test.each([
  ["2026-12-20", "менше місяця"], ["2026-12-15", "1 місяць"], ["2026-09-15", "4 місяці"], ["2026-01-16", "11 місяців"],
  ["2026-01-15", "1 рік"], ["2024-01-15", "3 роки"], ["2022-01-15", "5 років"],
])("вік тварини, яка народилася %s: %s", (birthDate, text) => {
  expect(formatAge(birthDate, new Date(2027, 0, 15, 12))).toBe(text);
});

test("тип тварини і власник", () => {
  expect(formatSpecies("Кіт", "female")).toBe("кішка");
  expect(formatSpecies("Кіт", "male")).toBe("кіт");
  expect(formatSpeciesList(["cat", "rabbit", "dog"])).toBe("Собаки, коти й кролики");
  expect(formatSpeciesList(["dog"])).toBe("Собаки");
  expect(formatSpeciesList([])).toBe("Зараз тварин немає");
  expect(formatOwner({ id: "1", role: "shelter", name: "Теплий дім", city: "Львів" })).toBe("Притулок «Теплий дім», Львів");
  expect(formatOwner({ id: "1", role: "user", name: "Олена", city: null })).toBe("Віддає: Олена");
});

test("типи у фільтрі: у множині, у сталому порядку, невідомий тип під своєю назвою", () => {
  const options = toSpeciesOptions([{ code: "cat", name: "Кіт" }, { code: "dog", name: "Собака" }]);
  expect(options.map((o) => o.label)).toEqual(["Собаки", "Коти"]);
  expect(toSpeciesOptions([{ code: "fox", name: "Лис" }])).toEqual([{ value: "fox", label: "Лис" }]);
});

test("тексти сповіщень", () => {
  const note = { id: 1, is_read: false, created_at: "", application: { id: 1, user: { name: "Марта" }, animal: { name: "Мурка" } } };
  const text = (data: Pick<Notification, "type" | "status">) => formatNotification({ ...note, ...data });
  expect(text({ type: "new_request", status: null })).toBe("Марта хоче забрати тварину «Мурка»");
  expect(text({ type: "new_report", status: null })).toBe("Марта розповідає, як звикає «Мурка»");
  expect(text({ type: "status_changed", status: { name: "Схвалено" } })).toBe("Твій запит на тварину «Мурка»: схвалено");
});

test("час для поля з календарем показує той самий момент", () => {
  const date = "2027-01-09T10:00:00.000Z";
  expect(new Date(toDateTimeInput(date)).toISOString()).toBe(date);
});

test("фото: формат і розмір", () => {
  const file = (type: string, size: number) => Object.defineProperty(new File([""], "f", { type }), "size", { value: size });
  expect(photoProblem(file("image/png", 1000))).toBe("");
  expect(photoProblem(file("image/gif", 1000))).toBe("Підійде лише JPG, PNG або WebP");
  expect(photoProblem(file("image/png", 10 * 1024 * 1024 + 1))).toBe("Фото завелике, вибери до 10 МБ");
});

test("у підборі 9 різних питань", () => {
  expect(new Set(questions.map((q) => q.name)).size).toBe(9);
});
