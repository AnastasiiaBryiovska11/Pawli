import { useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../hooks/useApi";
import { formatDay } from "../lib/format";
import type { Application } from "../types";
import { AnimalPhoto } from "./AnimalPhoto";
import { Message } from "./Message";
import { ApplicationBadge } from "./StatusBadge";

// status - номер із таблиці application_statuses, null означає «без фільтра»
const filters = [
  { status: null, label: "Усі" },
  { status: 1, label: "Нові" },
  { status: 2, label: "На розгляді" },
  { status: 3, label: "Знайомство" },
  { status: 5, label: "Усиновлено" },
];

/** Запити на тварин власника з фільтром за статусом. */
export function ReceivedRequests() {
  const [filter, setFilter] = useState<number | null>(null);
  const { data, error } = useApi<Application[]>("/account/requests");

  if (error) return <Message>{error}</Message>;
  if (!data) return <Message>Завантажуємо запити…</Message>;

  if (data.length === 0) {
    return <Message>Запитів ще немає. Вони з’являться тут, коли хтось обере твою тварину.</Message>;
  }

  // Усі запити вже завантажені, тому фільтр не робить нового запиту до сервера
  const shown = data.filter((request) => filter === null || request.status.id === filter);

  return (
    <>
      <div role="group" aria-label="Статус запиту" className="mb-7 flex flex-wrap gap-3">
        {filters.map(({ status, label }) => (
          <button
            key={label}
            type="button"
            aria-pressed={filter === status}
            onClick={() => setFilter(status)}
            className="pill"
          >
            {label}
          </button>
        ))}
      </div>

      {shown.length === 0 && <Message>Запитів із таким статусом немає.</Message>}
      <ul>
        {shown.map(({ id, animal, user, status, match_percent, created_at }) => (
          <li
            key={id}
            className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3 border-t-2 border-sand py-5 lg:grid-cols-[auto_2.4fr_1fr_1.1fr_2.2fr_auto]"
          >
            <AnimalPhoto animal={animal} className="size-23 rounded-full" />
            <div className="min-w-0">
              <h3 className="text-2xl leading-tight font-black">{animal.name}</h3>
              <p className="mt-1">{status.id === 5 ? `Новий дім: ${user.name}` : `${user.name} хоче забрати`}</p>
            </div>
            {/* На телефоні це один рядок під ім'ям, на широкому екрані окремі колонки */}
            <div className="col-start-2 flex flex-wrap items-center gap-x-5 gap-y-2 lg:contents">
              <span className="max-lg:empty:hidden">{match_percent !== null && `Збіг ${match_percent}%`}</span>
              <span>{formatDay(created_at)}</span>
              <span><ApplicationBadge status={status} /></span>
              <Link to={`/account/requests/${id}`} className="text-link">Відкрити запит</Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
