import type { ActivityLevel, Animal, MatchAnswers, Mood, Notification, Report, Sex, Size, Species } from "../types";

const rules = new Intl.PluralRules("uk");

/** Потрібна форма слова без самого числа: 1 тварина, 3 тварини, 5 тварин */
export function pluralWord(n: number, one: string, few: string, many: string): string {
  const form = rules.select(n);
  return form === "one" ? one : form === "few" ? few : many;
}

const plural = (n: number, one: string, few: string, many: string) => `${n} ${pluralWord(n, one, few, many)}`;

/** Вік за датою народження: "3 роки", "7 місяців" */
export function formatAge(birthDate: string, now = new Date()): string {
  const birth = new Date(birthDate);
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth();
  if (now.getDate() < birth.getDate()) months--;
  if (months < 1) return "менше місяця";
  if (months < 12) return plural(months, "місяць", "місяці", "місяців");
  return plural(Math.floor(months / 12), "рік", "роки", "років");
}

// Ліворуч слово, яке лежить у базі, праворуч підпис на сайті.
// Record не дасть забути варіант: без підпису код не збереться.
const sexes: Record<Sex, string> = { male: "Хлопчик", female: "Дівчинка" };
const sizes: Record<Size, string> = { small: "Маленький", medium: "Середній", large: "Великий" };
const activityLevels: Record<ActivityLevel, string> = { low: "Низька", medium: "Середня", high: "Висока" };

export const formatSex = (sex: Sex) => sexes[sex];
export const formatSize = (size: Size) => sizes[size];

/** Перетворює підписи на варіанти для форми: { value: "small", label: "Маленький" } */
const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

export const sexOptions = toOptions(sexes);
export const sizeOptions = toOptions(sizes);
export const activityOptions = toOptions(activityLevels);

/** Скільки тварин у каталозі: "9 тварин чекають на дім" */
export const formatWaiting = (n: number) =>
  plural(n, "тварина чекає на дім", "тварини чекають на дім", "тварин чекають на дім");

// Підписи в кабінеті адміна
export const formatAnimalCount = (n: number) => plural(n, "тварина", "тварини", "тварин");
export const formatPendingShelters = (n: number) =>
  plural(
    n,
    "новий притулок чекає на затвердження",
    "нові притулки чекають на затвердження",
    "нових притулків чекають на затвердження",
  );
/** Підпис біля великого числа, тому саме число тут не повторюємо */
export const formatAdopted = (n: number) =>
  pluralWord(n, "тварина вже знайшла дім", "тварини вже знайшли дім", "тварин уже знайшли дім");

/** Тип тварини для картки: "собака", "кролик", а для котів ще й "кішка" */
export function formatSpecies(name: string, sex: Sex): string {
  return name === "Кіт" && sex === "female" ? "кішка" : name.toLowerCase();
}

const speciesPlural: Record<string, string> = {
  dog: "собаки",
  cat: "коти",
  rabbit: "кролики",
  parrot: "папуги",
  rodent: "гризуни",
  turtle: "черепахи",
};

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);

/** Типи для фільтра в каталозі: { value: "dog", label: "Собаки" }. Порядок такий, як у списку вище */
export function toSpeciesOptions(species: Species[]) {
  const order = Object.keys(speciesPlural);
  return [...species]
    .sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code))
    // Якщо множини для типу ще не дописали, показуємо його назву з бази
    .map(({ code, name }) => ({ value: code, label: capitalize(speciesPlural[code] ?? name) }));
}

/** Кого віддає притулок: "Собаки й коти", "Собаки, коти й кролики" */
export function formatSpeciesList(codes: string[]): string {
  // Порядок беремо зі списку вище, щоб у всіх притулків він був однаковий
  const names = Object.keys(speciesPlural).filter((code) => codes.includes(code)).map((code) => speciesPlural[code]);
  if (names.length === 0) return "Зараз тварин немає";
  const last = names.pop()!;
  return capitalize(names.length > 0 ? `${names.join(", ")} й ${last}` : last);
}

/** Хто віддає тварину: "Притулок «Теплий дім», Львів" або "Віддає: Олена, Київ" */
export function formatOwner({ role, name, city }: Animal["owner"]): string {
  const owner = role === "shelter" ? `Притулок «${name}»` : `Віддає: ${name}`;
  return city ? `${owner}, ${city}` : owner;
}

/** День і місяць: "27 грудня" */
export const formatDay = (date: string) =>
  new Date(date).toLocaleDateString("uk", { day: "numeric", month: "long" });

// Як тварина звикає до нового дому. У базі лежить число від 1 до 5
const moods: Record<Mood, string> = { 1: "Погано", 2: "Важко", 3: "Звикає", 4: "Добре", 5: "Чудово" };
export const moodOptions = toOptions(moods);

/** Коротко про звіт: "20 грудня, звикає" */
export const formatReport = ({ created_at, mood }: Report) => `${formatDay(created_at)}, ${moods[mood].toLowerCase()}`;

/** День і час: "9 січня, 12:00" */
export const formatDayTime = (date: string) =>
  `${formatDay(date)}, ${new Date(date).toLocaleTimeString("uk", { hour: "2-digit", minute: "2-digit" })}`;

/** Текст сповіщення: що сталося і з якою твариною */
export function formatNotification({ type, status, application: { user, animal } }: Notification): string {
  if (type === "new_request") return `${user.name} хоче забрати тварину «${animal.name}»`;
  if (type === "new_report") return `${user.name} розповідає, як звикає «${animal.name}»`;
  return `Твій запит на тварину «${animal.name}»: ${status?.name.toLowerCase()}`;
}

/** Час знайомства: "Субота, 9 січня, 12:00" */
export function formatMeeting(date: string): string {
  const weekday = new Date(date).toLocaleDateString("uk", { weekday: "long" });
  return `${weekday[0].toUpperCase()}${weekday.slice(1)}, ${formatDayTime(date)}`;
}

/** Час із бази для поля з календарем: "2027-01-09T12:00" за годинником на цьому комп'ютері */
export function toDateTimeInput(date: string): string {
  const local = new Date(date);
  local.setMinutes(local.getMinutes() - local.getTimezoneOffset());
  return local.toISOString().slice(0, 16);
}

// Відповіді на питання підбору
const housing: Record<MatchAnswers["housing"], string> = {
  flat: "Квартира",
  house: "Приватний будинок",
  other: "Інше",
};
const homeTime: Record<MatchAnswers["home_time"], string> = {
  all_day: "Майже весь день",
  most_of_day: "Більшу частину дня",
  evenings: "Переважно ввечері",
  rarely: "Майже весь день поза домом",
};
// Ті самі варіанти для питань підбору
export const housingOptions = toOptions(housing);
export const homeTimeOptions = toOptions(homeTime);

const experience: Record<MatchAnswers["experience_level"], string> = {
  first_pet: "Це буде перша тварина",
  had_before: "Були раніше",
  has_now: "Є зараз",
};

/** Готові рядки «питання, відповідь» для картки в кабінеті */
export const formatAnswers = (answers: MatchAnswers) => [
  ["Житло", housing[answers.housing]],
  ["Час удома", homeTime[answers.home_time]],
  ["Досвід із тваринами", experience[answers.experience_level]],
  ["Діти", answers.has_children ? "Є" : "Немає"],
  ["Інші тварини", answers.has_pets ? "Є" : "Немає"],
];
