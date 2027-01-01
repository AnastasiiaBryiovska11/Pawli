// Підбір: 9 питань по одному і сторінка результату.
import { screen, waitFor } from "@testing-library/react";
import { questions } from "../../frontend/src/lib/questions";
import { callsTo, fail } from "./helpers/fakeApi";
import { address, animal, answers, openSite, shelter, user } from "./helpers/testSite";

const result = { answered: true, other_species: false, animals: [{ ...animal, match: { percent: 87, not_for_children: false } }] };
const next = () => screen.getByRole("button", { name: /Далі|Показати збіг/ });

test("людина відповідає на 9 питань, відповіді йдуть на backend, відкривається результат", async () => {
  const person = openSite("/match/questions", user, { "PUT /account/answers": answers, "GET /match": result });
  for (const [i, question] of questions.entries()) {
    expect(await screen.findByRole("heading", { name: question.text })).toBeVisible();
    expect(screen.getByText(`Питання ${i + 1} з 9`)).toBeVisible();
    await person.click(screen.getByRole("radio", { name: question.options[0].label }));
    await person.click(next());
  }
  await waitFor(() => expect(address()).toBe("/match"));
  // Вибрано перший варіант кожного питання
  const first = Object.fromEntries(questions.map((q) => [q.name, q.options[0].value]));
  expect(callsTo("PUT /account/answers")[0].body).toEqual(first);
  expect(await screen.findByText("87%")).toBeVisible();
});

test("без відповіді далі не пускає, «Назад» зберігає вибране", async () => {
  const person = openSite("/match/questions", user);
  await screen.findByText("Питання 1 з 9");
  await person.click(next());
  expect(screen.getByText("Питання 1 з 9")).toBeVisible();
  await person.click(screen.getByRole("radio", { name: "Квартира" }));
  await person.click(next());
  await person.click(screen.getByRole("button", { name: "Назад" }));
  expect(screen.getByRole("radio", { name: "Квартира" })).toBeChecked();
});

test("хто вже проходив підбір, бачить свої минулі відповіді", async () => {
  openSite("/match/questions", user, { "GET /account/answers": { ...answers, housing: "house" } });
  expect(await screen.findByRole("radio", { name: "Приватний будинок" })).toBeChecked();
});

test("відповіді не збереглися: видно чому, вибране не зникає", async () => {
  const person = openSite("/match/questions", user, { "GET /account/answers": answers, "PUT /account/answers": fail(500, "Помилка сервера") });
  await screen.findByText("Питання 1 з 9");
  for (let i = 0; i < 9; i++) await person.click(next());
  expect(await screen.findByText("Помилка сервера")).toBeVisible();
  expect(screen.getByRole("radio", { name: "Ні" })).toBeChecked();
});

test("без відповідей результат веде на питання", async () => {
  openSite("/match", user, { "GET /match": { answered: false, other_species: false, animals: [] } });
  await waitFor(() => expect(address()).toBe("/match/questions"));
});

test("потрібного типу немає: сторінка це пояснює", async () => {
  openSite("/match", user, { "GET /match": { ...result, other_species: true } });
  expect(await screen.findByText(/Тварин, яких ти шукаєш, зараз немає/)).toBeVisible();
});

test("гість бачить прохання увійти", async () => {
  openSite("/match");
  expect(await screen.findByText(/Дай відповідь на 9 коротких питань/)).toBeVisible();
});

test("притулку пояснюємо, що підбір не для нього", async () => {
  openSite("/match", shelter);
  expect(await screen.findByText(/Підбір працює для людей/)).toBeVisible();
});
