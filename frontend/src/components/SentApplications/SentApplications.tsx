import { Link } from "react-router-dom";
import { useApi } from "../../hooks/useApi";
import { formatMeeting, formatOwner, formatReport } from "../../lib/format";
import type { Application } from "../../types";
import { AnimalPhoto } from "../AnimalPhoto/AnimalPhoto";
import { Message } from "../Message/Message";
import { ApplicationBadge } from "../StatusBadge/StatusBadge";
import "./SentApplications.css";

/** Одне речення про те, що зараз із запитом. Номери статусів - із таблиці application_statuses. */
function explain({ status, meeting_at, animal, cancel_reason, reports }: Application): string {
  const owner = animal.owner.role === "shelter" ? "Притулок" : "Власник";
  switch (status.id) {
    case 1: return `${owner} ще не відповів на твій запит`;
    case 2: return `${owner} розглядає твій запит`;
    case 3: return meeting_at ? formatMeeting(meeting_at) : "Час знайомства ще не призначено";
    case 4: return "Запит схвалено, домовся, коли забрати тварину";
    case 5: return reports[0] ? `Останній звіт: ${formatReport(reports[0])}` : `Як ${animal.name} звикає до нового дому?`;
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
      <div className="sand-line applications-empty">
        <p>Запитів ще немає. Обери тварину, з якою хочеш познайомитися.</p>
        <Link to="/animals" className="button applications-button">Переглянути тварин</Link>
      </div>
    );
  }

  return (
    <ul className="applications">
      {data.map((application) => {
        const { id, animal, status, owner_comment } = application;
        return (
          <li key={id} className="sand-line application">
            <AnimalPhoto animal={animal} className="application-photo" />
            <div className="application-text">
              <div className="application-top">
                <h3 className="card-title application-name">
                  <Link to={`/animals/${animal.id}`}>{animal.name}</Link>
                </h3>
                <ApplicationBadge status={status} />
              </div>
              <p className="application-line">{formatOwner(animal.owner)}</p>
              <p className="application-line">{explain(application)}</p>
              {owner_comment && <p className="application-line">Коментар: {owner_comment}</p>}
              {status.id === 5 && (
                <Link to={`/account/applications/${id}/report`} className="text-link application-report">
                  Розповісти, як справи
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
