// Модульні тести: формула відсотка збігу окремо від сервера й бази.
import { calculateMatch } from "../../backend/src/services/match";
import type { Animal, MatchAnswers } from "../../backend/src/types";
import { animalRow, answers } from "./helpers/testData";

const now = new Date("2027-01-01T12:00:00Z");
// Дорослий пес, якому майже 5 років
const barni = { ...animalRow, id: 1 } as unknown as Animal;

// Людина, для якої враховуються всі вісім критеріїв, і всі збігаються
const fullAnswers: MatchAnswers = {
  ...answers, has_pets: true, experience_level: "has_now", has_children: true, preferred_age: "adult",
};

const percent = (a: Partial<MatchAnswers>, b: Partial<Animal> = {}, date = now) =>
  calculateMatch({ ...fullAnswers, ...a }, { ...barni, ...b }, date).percent;

test("усе збігається - 100%", () => {
  expect(percent({})).toBe(100);
});

describe("один критерій не збігся: від 100 віднімається його вага", () => {
  test.each<[string, number, Partial<MatchAnswers>, Partial<Animal>]>([
    ["не ладнає з тваринами, вага 22", 78, {}, { good_with_pets: false }],
    ["не може жити у квартирі, вага 19", 81, {}, { indoor: false }],
    ["людина не готова до особливого догляду, вага 17", 83, {}, { has_special_needs: true }],
    ["активність протилежна, вага 14", 86, { activity_level: "low" }, { activity_level: "high" }],
    ["активність сусідня, половина від 14", 93, { activity_level: "low" }, {}],
    ["бракує одного рівня часу, третина від 11", 96, { care_time: "under_1h" }, {}],
    ["не ладнає з дітьми, вага 8", 92, {}, { good_with_children: false }],
    ["сусідня вікова група, третина від 6", 98, { preferred_age: "senior" }, {}],
  ])("%s", (_name, expected, a, b) => {
    expect(percent(a, b)).toBe(expected);
  });

  test("перша тварина, а вона не привчена, вага 3", () => {
    // З першою твариною критерій «інші тварини» не враховується, тож сума ваг 78: 75 / 78 = 96%
    expect(percent({ experience_level: "first_pet", has_pets: false }, { trained: false })).toBe(96);
  });
});

describe("критерій, якого не враховуємо", () => {
  test("власник не вказав, чи ладнає з тваринами: ділимо на 78, а не на 100", () => {
    // Не збіглася лише вага дітей: (78 - 8) / 78 = 90%
    expect(percent({}, { good_with_pets: null, good_with_children: false })).toBe(90);
  });

  test("людині без дітей і тварин байдуже, чи тварина з ними ладнає", () => {
    const alone = { has_pets: false, has_children: false, experience_level: "had_before" } as const;
    expect(percent(alone, { good_with_pets: false, good_with_children: false })).toBe(100);
  });

  test("у приватному будинку не важливо, чи може тварина жити в домі", () => {
    expect(percent({ housing: "house" }, { indoor: false })).toBe(100);
  });

  test("власник не вказав нічого: відсоток однаково є числом", () => {
    const unknown = { activity_level: null, indoor: null, trained: null, good_with_children: null, good_with_pets: null };
    expect(percent({}, unknown)).toBe(100);
  });
});

test("тварині з особливими потребами важливо, щоб хтось був удома", () => {
  const ready = { special_needs: true };
  const sick = { has_special_needs: true };
  expect(percent({ ...ready, home_time: "all_day" }, sick)).toBe(100);
  // Час на догляд є, але вдома нікого: половина від ваги 11
  expect(percent({ ...ready, home_time: "rarely" }, sick)).toBe(95);
});

describe("вікові групи", () => {
  // Відсоток 100 буває лише тоді, коли група тварини така сама, як у відповіді
  test.each([
    ["baby", "2026-01-02", "завтра виповниться 1 рік"],
    ["young", "2026-01-01", "сьогодні виповнився 1 рік"],
    ["young", "2024-01-02", "завтра виповниться 3"],
    ["adult", "2024-01-01", "сьогодні виповнилося 3"],
    ["adult", "2019-01-02", "завтра виповниться 8"],
    ["senior", "2019-01-01", "сьогодні виповнилося 8"],
  ] as const)("%s: народилася %s, %s", (preferred_age, birth_date, _note) => {
    expect(percent({ preferred_age }, { birth_date })).toBe(100);
  });
});

test("про дітей попереджаємо окремо, навіть коли відсоток великий", () => {
  const match = calculateMatch(fullAnswers, { ...barni, good_with_children: false }, now);
  expect(match).toEqual({ percent: 92, not_for_children: true });
  expect(calculateMatch({ ...fullAnswers, has_children: false }, { ...barni, good_with_children: false }, now).not_for_children).toBe(false);
});
