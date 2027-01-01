import { useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../../hooks/useApi";
import { formatDay, formatReport } from "../../lib/format";
import type { Application } from "../../types";
import { AnimalPhoto } from "../AnimalPhoto/AnimalPhoto";
import { Message } from "../Message/Message";
import { ApplicationBadge } from "../StatusBadge/StatusBadge";
import "./ReceivedRequests.css";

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
      <div role="group" aria-label="Статус запиту" className="pill-group request-filters">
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
        {shown.map(({ id, animal, user, status, match_percent, created_at, reports }) => (
          <li key={id} className="sand-line request">
            <AnimalPhoto animal={animal} className="request-photo" />
            <div className="request-text">
              <h3 className="request-name">{animal.name}</h3>
              <p className="request-user">{status.id === 5 ? `Новий дім: ${user.name}` : `${user.name} хоче забрати`}</p>
              {reports[0] && <p>Останній звіт: {formatReport(reports[0])}</p>}
            </div>
            {/* На телефоні це один рядок під ім'ям, на широкому екрані окремі колонки */}
            <div className="request-details">
              <span className="request-match">{match_percent !== null && `Збіг ${match_percent}%`}</span>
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
