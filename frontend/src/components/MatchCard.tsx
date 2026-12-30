import { Link } from "react-router-dom";
import { explainMatch } from "../lib/match";
import type { Match } from "../types";
import { EarCard } from "./EarCard";

/** Картка «Сумісність» на сторінці тварини: пояснення відсотка або запрошення пройти підбір. */
export function MatchCard({ match }: { match?: Match }) {
  if (!match) {
    return (
      <EarCard className="text-beige">
        <h2 className="text-3xl sm:text-3xl">Чи підходите ви одне одному?</h2>
        <p className="mt-3">Дай відповідь на 9 питань про дім і свій день, і ми покажемо відсоток сумісності.</p>
        <Link to="/match/questions" className="button mt-5">Розрахувати сумісність</Link>
      </EarCard>
    );
  }

  const { good, bad, unknown } = explainMatch(match);
  return (
    <EarCard className="text-beige">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 className="text-3xl sm:text-3xl">Чому {match.percent}%</h2>
        <Link to="/match/questions" className="text-link text-base">Змінити відповіді</Link>
      </div>
      {match.not_for_children && <p className="mt-4 font-black">Не підходить для дітей</p>}
      <ul className="mt-4 grid gap-2.5">
        {good.map((text) => (
          <li key={text} className="flex items-start gap-3">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 size-6 shrink-0">
              <circle cx="12" cy="12" r="12" className="fill-brown" />
              <path d="M7 12.5l3.5 3.5L17 9" className="fill-none stroke-white stroke-[2.5]" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {text}
          </li>
        ))}
      </ul>
      {bad.length > 0 && (
        <>
          <p className="mt-5 font-extrabold">Зверни увагу</p>
          <ul className="mt-1 grid gap-1">
            {bad.map((text) => <li key={text}>{text}</li>)}
          </ul>
        </>
      )}
      {unknown.length > 0 && (
        <p className="mt-5 text-base">Власник не вказав, тому не враховано: {unknown.join(", ")}.</p>
      )}
    </EarCard>
  );
}
