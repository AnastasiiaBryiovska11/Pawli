import type { MatchAnswers } from "../types.js";
import { type Body, choice, yesNo } from "./errors.js";

/** Перевіряє відповіді на 9 питань підбору і готує рядок для таблиці match_answers. */
export function matchAnswers(body: Body): MatchAnswers {
  const experience_level = choice(body, "experience_level", "Домашні тварини", ["first_pet", "had_before", "has_now"]);
  return {
    housing: choice(body, "housing", "Житло", ["flat", "house", "other"]),
    home_time: choice(body, "home_time", "Час удома", ["all_day", "most_of_day", "evenings", "rarely"]),
    care_time: choice(body, "care_time", "Час для тварини", ["under_1h", "1_2h", "3_4h", "over_4h"]),
    activity_level: choice(body, "activity_level", "Активність", ["low", "medium", "high"]),
    experience_level,
    // Про інших тварин окремо не питаємо: це вже видно з відповіді «Так, є зараз»
    has_pets: experience_level === "has_now",
    has_children: yesNo(body, "has_children", "Діти"),
    preferred_species: choice(body, "preferred_species", "Кого ти хочеш взяти", ["dog", "cat", "other", "any"]),
    preferred_age: choice(body, "preferred_age", "Вік тварини", ["baby", "young", "adult", "senior", "any"]),
    special_needs: yesNo(body, "special_needs", "Особливий догляд"),
  };
}
