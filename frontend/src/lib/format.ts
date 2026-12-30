import type { MatchAnswers, Sex } from "../types";

const rules = new Intl.PluralRules("uk");

function plural(n: number, one: string, few: string, many: string): string {
  const form = rules.select(n);
  return `${n} ${form === "one" ? one : form === "few" ? few : many}`;
}

/** Вік за датою народження: "3 роки", "7 місяців" */
export function formatAge(birthDate: string, now = new Date()): string {
  const birth = new Date(birthDate);
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth();
  if (now.getDate() < birth.getDate()) months--;
  if (months < 1) return "менше місяця";
  if (months < 12) return plural(months, "місяць", "місяці", "місяців");
  return plural(Math.floor(months / 12), "рік", "роки", "років");
}

export const formatSex = (sex: Sex) => (sex === 1 ? "Хлопчик" : "Дівчинка");

/** Розмір у базі - число від 1 до 3 */
export const formatSize = (size: number) => ["Маленький", "Середній", "Великий"][size - 1];

export const formatCount = (n: number) => plural(n, "тварина", "тварини", "тварин");

/** Тип тварини для картки: "собака", "кролик", а для котів ще й "кішка" */
export function formatSpecies(name: string, sex: Sex): string {
  return name === "Кіт" && sex === 0 ? "кішка" : name.toLowerCase();
}

/** День і місяць: "27 грудня" */
export const formatDay = (date: string) =>
  new Date(date).toLocaleDateString("uk", { day: "numeric", month: "long" });

/** Час знайомства: "Субота, 9 січня, 12:00" */
export function formatMeeting(date: string): string {
  const weekday = new Date(date).toLocaleDateString("uk", { weekday: "long" });
  const time = new Date(date).toLocaleTimeString("uk", { hour: "2-digit", minute: "2-digit" });
  return `${weekday[0].toUpperCase()}${weekday.slice(1)}, ${formatDay(date)}, ${time}`;
}

// Відповіді на питання підбору. У базі лежить номер варіанта, рахуючи від 1.
const housing = ["Квартира", "Приватний будинок", "Інше"];
const homeTime = ["Майже весь день", "Більшу частину дня", "Переважно ввечері", "Майже весь день поза домом"];
const experience = ["Це буде перша тварина", "Були раніше", "Є зараз"];

/** Готові рядки «питання, відповідь» для картки в кабінеті */
export const formatAnswers = (answers: MatchAnswers) => [
  ["Житло", housing[answers.housing - 1]],
  ["Час удома", homeTime[answers.home_time - 1]],
  ["Досвід із тваринами", experience[answers.experience_level - 1]],
  ["Діти", answers.has_children ? "Є" : "Немає"],
  ["Інші тварини", answers.has_pets ? "Є" : "Немає"],
];
