import type { Account, Animal, CriterionName, Match, MatchAnswers, MatchResult } from "../types.js";
import { getAnswers } from "./account.js";
import { listAnimals } from "./animals.js";

// Ваги критеріїв, разом 100. Що частіше через цю причину тварин повертають, то більша вага.
const WEIGHTS: Record<CriterionName, number> = {
  pets: 22,
  housing: 19,
  special_needs: 17,
  activity: 14,
  time: 11,
  children: 8,
  age: 6,
  experience: 3,
};

// Варіанти від найменшого до найбільшого. Місце у списку показує, наскільки відповіді далекі.
const ACTIVITY = ["low", "medium", "high"];
const CARE_TIME = ["under_1h", "1_2h", "3_4h", "over_4h"];
const HOME_TIME = ["all_day", "most_of_day", "evenings", "rarely"];
const AGES = ["baby", "young", "adult", "senior"];

/** Так - 1, ні - 0, невідомо - null. */
const yes = (value: boolean | null) => (value === null ? null : value ? 1 : 0);

/** 1, якщо варіанти однакові, 0, якщо вони на різних кінцях списку. */
const closeness = (a: string, b: string, options: string[]) =>
  1 - Math.abs(options.indexOf(a) - options.indexOf(b)) / (options.length - 1);

/** Вікова група: до 1 року, 1-3, 3-8, від 8 років. */
function ageGroup(birthDate: string, now: Date): string {
  const birth = new Date(birthDate);
  let years = now.getFullYear() - birth.getUTCFullYear();
  const birthday = new Date(now.getFullYear(), birth.getUTCMonth(), birth.getUTCDate());
  if (now < birthday) years--; // цього року дня народження ще не було
  if (years < 1) return "baby";
  if (years < 3) return "young";
  if (years < 8) return "adult";
  return "senior";
}

/** Чи вистачить людині часу. Потребу тварини власник не вказує, тому виводимо її з інших полів. */
function timeScore(answers: MatchAnswers, animal: Animal, age: string): number | null {
  if (animal.activity_level === null) return null;
  // Малюкам і тваринам з особливими потребами треба більше уваги
  const needsCare = age === "baby" || animal.has_special_needs;
  const needed = ACTIVITY.indexOf(animal.activity_level) + (needsCare ? 1 : 0);
  const available = CARE_TIME.indexOf(answers.care_time);
  // Зайвий час оцінку не знижує, а за кожен рівень, якого бракує, мінус третина
  const care = 1 - Math.max(0, needed - available) / 3;
  if (!needsCare) return care;

  // Таким тваринам важливо ще й те, щоб хтось був удома: беремо середнє двох оцінок
  const home = 1 - HOME_TIME.indexOf(answers.home_time) / 3;
  return (care + home) / 2;
}

/**
 * Оцінка кожного критерію від 0 до 1.
 * null - власник тварини не вказав потрібних даних, undefined - питання цієї людини не стосується.
 * В обох випадках критерій не враховується.
 */
function rate(answers: MatchAnswers, animal: Animal, now: Date): Record<CriterionName, number | null | undefined> {
  const age = ageGroup(animal.birth_date, now);

  return {
    pets: answers.has_pets ? yes(animal.good_with_pets) : undefined,
    housing: answers.housing === "house" ? 1 : yes(animal.indoor),
    special_needs: yes(answers.special_needs || !animal.has_special_needs),
    activity: animal.activity_level && closeness(answers.activity_level, animal.activity_level, ACTIVITY),
    time: timeScore(answers, animal, age),
    children: answers.has_children ? yes(animal.good_with_children) : undefined,
    age: answers.preferred_age === "any" ? undefined : closeness(answers.preferred_age, age, AGES),
    experience: answers.experience_level !== "first_pet" ? 1 : yes(animal.trained),
  };
}

/** Відсоток збігу: сума (вага * оцінка), поділена на суму ваг врахованих критеріїв. */
export function calculateMatch(answers: MatchAnswers, animal: Animal, now = new Date()): Match {
  const scores = rate(answers, animal, now);
  const criteria: Match["criteria"] = [];
  let points = 0;
  let maxPoints = 0;

  for (const name of Object.keys(WEIGHTS) as CriterionName[]) {
    const score = scores[name];
    if (score === undefined) continue;
    criteria.push({ name, score });
    if (score === null) continue;
    points += WEIGHTS[name] * score;
    maxPoints += WEIGHTS[name];
  }

  return {
    // На нуль не поділимо: «Особливі потреби» враховуються завжди
    percent: Math.round((points / maxPoints) * 100),
    criteria,
    // Вага дітей невелика, тому про ризик попереджаємо окремо, за будь-якого відсотка
    not_for_children: answers.has_children && animal.good_with_children === false,
  };
}

/** Додає тваринам відсоток збігу, якщо ввійшла людина, яка вже пройшла підбір. */
export async function addMatch(animals: Animal[], account: Account | null | undefined): Promise<Animal[]> {
  if (account?.role !== "user") return animals;
  const answers = await getAnswers(account.id);
  if (!answers) return animals;
  // Зі своєю твариною збіг не потрібен
  return animals.map((a) => (a.owner.id === account.id ? a : { ...a, match: calculateMatch(answers, a) }));
}

/** Чи це той тип, який людина хоче взяти. «Інша тварина» - будь-яка, крім собаки й кота. */
function isWanted(animal: Animal, wanted: MatchAnswers["preferred_species"]): boolean {
  if (wanted === "any") return true;
  if (wanted === "other") return !["dog", "cat"].includes(animal.species.code);
  return animal.species.code === wanted;
}

/** Результат підбору: тварини потрібного типу від найбільшого збігу до найменшого. */
export async function findMatches(account: Account): Promise<MatchResult> {
  const answers = await getAnswers(account.id);
  if (!answers) return { answered: false, other_species: false, animals: [] };

  const others = (await listAnimals({})).filter((animal) => animal.owner.id !== account.id);
  const wanted = others.filter((animal) => isWanted(animal, answers.preferred_species));
  // Потрібного типу зараз немає: показуємо всіх, а сторінка це пояснює
  const animals = (wanted.length > 0 ? wanted : others)
    .map((animal) => ({ ...animal, match: calculateMatch(answers, animal) }))
    .sort((a, b) => b.match.percent - a.match.percent);
  return { answered: true, other_species: wanted.length === 0 && others.length > 0, animals };
}
