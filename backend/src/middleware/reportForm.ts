import type { Mood, NewReport } from "../types.js";
import { type Body, checkLength, choice, text } from "./errors.js";

/** Перевіряє форму «Звіт про адаптацію». */
export function newReport(body: Body): NewReport {
  checkLength(body);
  return {
    // З форми приходить текст "4", а в базі лежить число 4
    mood: Number(choice(body, "mood", "Як почувається тварина", ["1", "2", "3", "4", "5"])) as Mood,
    description: text(body, "description", "Що нового"),
  };
}
