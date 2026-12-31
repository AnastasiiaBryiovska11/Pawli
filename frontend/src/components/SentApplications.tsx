import { Link } from "react-router-dom";
import { useApi } from "../hooks/useApi";
import { formatMeeting } from "../lib/format";
import type { Application } from "../types";
import { AnimalPhoto } from "./AnimalPhoto";
import { Message } from "./Message";
import { ApplicationBadge } from "./StatusBadge";

/** Одне речення про те, що зараз із запитом. Номери статусів - із таблиці application_statuses. */
function explain({ status, meeting_at, animal, cancel_reason }: Application): string {
  const owner = animal.owner.role === "shelter" ? "Притулок" : "Власник";
  switch (status.id) {
    case 1: return `${owner} ще не відкривав твій запит`;
    case 2: return `${owner} ще читає твій запит`;
    case 3: return meeting_at ? formatMeeting(meeting_at) : "Час знайомства ще не призначено";
    case 4: return "Запит схвалено, домовся, коли забрати тварину";
    case 5: return `Як ${animal.name} звикає до нового дому?`;
    case 7: return cancel_reason ? `Причина: ${cancel_reason.name.toLowerCase()}` : "Запит скасовано";
    default: return "Цього разу не склалося";
  }
}

/** «Мої запити»: що людина надіслала і на якому це етапі. */
export function SentApplications() {
  const { data, error } = useApi<Application[]>("/account/applications");

  if (error) return <Message>{error}</Message>;
  if (!data) return <Message>Завантажуємо запити…</Message>;
  if (data.length === 0) {
    return (
      <div className="mt-3 border-t-2 border-sand pt-6">
        <p>Запитів ще немає. Обери тварину, з якою хочеш познайомитися.</p>
        <Link to="/animals" className="button mt-5">Переглянути тварин</Link>
      </div>
    );
  }

  return (
    <ul className="mt-3">
      {data.map((application) => {
        const { id, animal, status, owner_comment } = application;
        const owner = animal.owner.role === "shelter" ? `Притулок «${animal.owner.name}»` : `Віддає: ${animal.owner.name}`;
        return (
          <li key={id} className="flex gap-6 border-t-2 border-sand py-6">
            <AnimalPhoto animal={animal} className="size-20 shrink-0 rounded-full sm:size-28" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <h3 className="text-3xl leading-tight font-black">
                  <Link to={`/animals/${animal.id}`} className="hover:underline">{animal.name}</Link>
                </h3>
                <ApplicationBadge status={status} />
              </div>
              <p className="mt-1">{owner}{animal.owner.city && `, ${animal.owner.city}`}</p>
              <p className="mt-1">{explain(application)}</p>
              {owner_comment && <p className="mt-1">Коментар: {owner_comment}</p>}
              {status.id === 5 && (
                <Link to="/account/report" className="text-link mt-1 inline-block">Розповісти, як справи</Link>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
