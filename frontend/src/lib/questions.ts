import type { MatchAnswers } from "../types";
import { homeTimeOptions, housingOptions } from "./format";

interface Question {
  /** Назва колонки в таблиці match_answers */
  name: keyof MatchAnswers;
  text: string;
  options: { value: string; label: string }[];
}

const yesNo = [{ value: "true", label: "Так" }, { value: "false", label: "Ні" }];

/** Питання підбору в тому порядку, у якому їх бачить людина. */
export const questions: Question[] = [
  { name: "housing", text: "Де ти живеш?", options: housingOptions },
  { name: "home_time", text: "Скільки часу ти зазвичай буваєш удома?", options: homeTimeOptions },
  {
    name: "care_time",
    text: "Скільки часу щодня ти готова / готовий приділяти тварині?",
    options: [
      { value: "under_1h", label: "До 1 години" },
      { value: "1_2h", label: "1–2 години" },
      { value: "3_4h", label: "3–4 години" },
      { value: "over_4h", label: "Більше 4 годин" },
    ],
  },
  {
    name: "activity_level",
    text: "Який у тебе рівень фізичної активності?",
    options: [
      { value: "low", label: "Низький" },
      { value: "medium", label: "Помірний" },
      { value: "high", label: "Високий" },
    ],
  },
  {
    // З цієї відповіді backend визначає ще й has_pets
    name: "experience_level",
    text: "Чи є або були в тебе домашні тварини?",
    options: [
      { value: "has_now", label: "Так, є зараз" },
      { value: "had_before", label: "Були раніше, зараз немає" },
      { value: "first_pet", label: "Ні, це буде перша" },
    ],
  },
  { name: "has_children", text: "Чи живуть із тобою діти?", options: yesNo },
  {
    name: "preferred_species",
    text: "Кого ти хочеш взяти?",
    options: [
      { value: "dog", label: "Собаку" },
      { value: "cat", label: "Кота" },
      { value: "other", label: "Іншу тварину" },
      { value: "any", label: "Не має значення" },
    ],
  },
  {
    name: "preferred_age",
    text: "Якого віку тварину ти шукаєш?",
    options: [
      { value: "baby", label: "Малюка, до 1 року" },
      { value: "young", label: "Молоду, 1–3 роки" },
      { value: "adult", label: "Дорослу, 3–8 років" },
      { value: "senior", label: "Літню, від 8 років" },
      { value: "any", label: "Не має значення" },
    ],
  },
  {
    name: "special_needs",
    text: "Чи готова / готовий ти взяти тварину, якій потрібен особливий догляд?",
    options: yesNo,
  },
];
