import type { CriterionName, Match } from "../types";

// good - критерій збігся повністю, bad - частково або зовсім ні
const texts: Record<CriterionName, { label: string; good: string; bad: string }> = {
  pets: { label: "Інші тварини", good: "ладнає з ними", bad: "не ладнає з іншими тваринами" },
  housing: { label: "Житло", good: "твоє підходить", bad: "не може жити в домі" },
  special_needs: { label: "Догляд", good: "ти впораєшся", bad: "потрібен особливий" },
  activity: { label: "Активність", good: "твій ритм збігається", bad: "ваш ритм відрізняється" },
  time: { label: "Час", good: "твого вистачить", bad: "може знадобитися більше уваги" },
  children: { label: "Діти", good: "ладнає з ними", bad: "не ладнає з дітьми" },
  age: { label: "Вік", good: "такий, як ти хочеш", bad: "не зовсім той, що ти хочеш" },
  experience: { label: "Досвід", good: "твого достатньо", bad: "ще не привчена, а це твоя перша тварина" },
};

/** Ділить критерії на три списки для пояснення «Чому 96%». */
export function explainMatch({ criteria }: Match) {
  return {
    good: criteria.filter((c) => c.score === 1).map(({ name }) => `${texts[name].label}: ${texts[name].good}`),
    bad: criteria.filter((c) => c.score !== null && c.score < 1).map(({ name }) => `${texts[name].label}: ${texts[name].bad}`),
    // Цього власник не вказав, тому у відсоток воно не входить
    unknown: criteria.filter((c) => c.score === null).map(({ name }) => texts[name].label.toLowerCase()),
  };
}
