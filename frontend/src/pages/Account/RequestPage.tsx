import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiPut } from "../../api/client";
import { AccountHeader } from "../../components/AccountHeader/AccountHeader";
import { EarCard } from "../../components/EarCard/EarCard";
import { Field } from "../../components/Field/Field";
import { Message } from "../../components/Message/Message";
import { ApplicationBadge } from "../../components/StatusBadge/StatusBadge";
import { useApi } from "../../hooks/useApi";
import { useForm } from "../../hooks/useForm";
import { formatAnswers, formatDay, formatMeeting, formatReport, toDateTimeInput } from "../../lib/format";
import type { ApplicationDetails } from "../../types";
import "./RequestPage.css";

// Номери з таблиці application_statuses
const NEW = 1;
const IN_REVIEW = 2;
const MEETING = 3;
const ADOPTED = 5;
const REJECTED = 6;

const choices = [
  { status: IN_REVIEW, label: "На розгляді" },
  { status: MEETING, label: "Знайомство" },
  { status: 4, label: "Схвалено" },
  { status: ADOPTED, label: "Усиновлено" },
];

/** Один запит: власник тварини читає про людину і вирішує, що далі. */
export function RequestPage() {
  const { id } = useParams();
  const { data: request, error } = useApi<ApplicationDetails>(`/account/requests/${id}`);

  if (!request) return <div className="container-page"><Message>{error ?? "Завантажуємо запит…"}</Message></div>;
  const { animal, user, status } = request;

  return (
    <>
      <AccountHeader title={`${user.name} хоче забрати тварину «${animal.name}»`}>
        <p className="request-top">
          <Link to="/account" className="text-link">До всіх запитів</Link>
          <ApplicationBadge status={status} />
        </p>
      </AccountHeader>
      <div className="container-page page-content request-columns">
        <Person request={request} />
        {/* Без цього div картка розтягнулася б на висоту лівої колонки */}
        <div>
          <EarCard color="sand">
            <h2 className="card-title">Рішення</h2>
            {/* Після 5, 6 і 7 (усиновлено, відхилено, скасовано) змінити вже нічого не можна */}
            {status.id < ADOPTED ? <DecisionForm request={request} /> : <FinalDecision request={request} />}
          </EarCard>
          {status.id === ADOPTED && <Reports request={request} />}
        </div>
      </div>
    </>
  );
}

/** Контакти людини, її розповідь, відповіді з підбору та історія запиту. */
function Person({ request }: { request: ApplicationDetails }) {
  const { user, animal, answers, match_percent, history } = request;
  const facts = [
    ["Телефон", user.phone ?? "Не вказано"],
    ["Пошта", user.email],
    ["Місто", user.city ?? "Не вказано"],
    ["Зручно зустрітися", request.preferred_time],
    [`Чому ${animal.name}`, request.motivation],
  ];

  return (
    <div className="request-person">
      <section>
        <h2 className="section-title">Про людину</h2>
        <dl className="facts">
          {facts.map(([label, value]) => (
            <div key={label} className="sand-line fact">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <EarCard color="beige">
        <h2 className="card-title">{match_percent === null ? "Підбір" : `Збіг ${match_percent}%`}</h2>
        {answers ? (
          <dl className="request-answers">
            {formatAnswers(answers).map(([question, answer]) => (
              <div key={question}>
                <dt>{question}:</dt>
                <dd>{answer}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="request-answers">Людина ще не проходила підбір.</p>
        )}
      </EarCard>

      <section>
        <h2 className="card-title">Історія</h2>
        <ul className="request-history">
          {history.map(({ id, changed_at, status }) => (
            <li key={id}>{formatDay(changed_at)}: {status.name.toLowerCase()}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Звіти про адаптацію: як тварині в новому домі. Найновіший угорі. */
function Reports({ request: { user, reports } }: { request: ApplicationDetails }) {
  return (
    <section className="request-reports">
      <h2 className="card-title">Звіти про адаптацію</h2>
      {reports.length === 0 && <p className="request-reports-empty">{user.name} ще не розповідає, як справи.</p>}
      <ul>
        {reports.map((report) => (
          <li key={report.id} className="sand-line request-report">
            {report.photo_url && <img src={report.photo_url} alt="Фото зі звіту" className="request-report-photo" />}
            <div className="request-report-text">
              <h3 className="request-report-title">{formatReport(report)}</h3>
              <p>{report.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DecisionForm({ request }: { request: ApplicationDetails }) {
  const { id, user, meeting_at, owner_comment } = request;
  const navigate = useNavigate();
  // Новий запит власник уже відкрив, тому пропонуємо «На розгляді»
  const suggested = request.status.id === NEW ? IN_REVIEW : request.status.id;
  const [status, setStatus] = useState(suggested);
  const rejecting = status === REJECTED;

  const { message, sending, handleSubmit } = useForm(async (data) => {
    // Поле дає місцевий час, а база зберігає час разом із часовим поясом
    const meeting = data.meeting_at ? new Date(String(data.meeting_at)).toISOString() : null;
    await apiPut(`/account/requests/${id}`, {
      status_id: status,
      meeting_at: meeting,
      owner_comment: data.owner_comment,
    });
    navigate("/account");
  });

  return (
    <form onSubmit={handleSubmit}>
      <div className="decision-fields">
        {rejecting ? (
          <p>Запит буде відхилено. Повернути його потім не можна.</p>
        ) : (
          <>
            <div role="group" aria-label="Статус">
              <span className="form-label">Статус</span>
              <div className="pill-group">
                {choices.map((choice) => (
                  <button
                    key={choice.status}
                    type="button"
                    aria-pressed={status === choice.status}
                    onClick={() => setStatus(choice.status)}
                    className="pill"
                  >
                    {choice.label}
                  </button>
                ))}
              </div>
            </div>
            {status === ADOPTED && (
              <p>Тварина зникне з каталогу, а решту запитів на неї буде відхилено. Змінити це потім не можна.</p>
            )}
            <Field
              label="Коли знайомство"
              name="meeting_at"
              type="datetime-local"
              defaultValue={meeting_at ? toDateTimeInput(meeting_at) : ""}
              required={status === MEETING}
            />
          </>
        )}
        <label>
          <span className="form-label">Коментар, його побачить {user.name}</span>
          <textarea
            name="owner_comment"
            rows={3}
            maxLength={2000}
            defaultValue={owner_comment ?? ""}
            placeholder={rejecting ? "Наприклад, чому не склалося" : "Наприклад, куди прийти, що взяти і твій телефон"}
            className="field"
          />
        </label>
      </div>
      <div className="form-actions">
        <button type="submit" disabled={sending} className="button button-large">
          {sending ? "Зберігаємо…" : rejecting ? "Відхилити" : "Зберегти"}
        </button>
        <button
          type="button"
          onClick={() => setStatus(rejecting ? suggested : REJECTED)}
          className="text-link"
        >
          {rejecting ? "Повернутися" : "Відхилити запит"}
        </button>
      </div>
      <p role="status">{message && <span className="form-message">{message}</span>}</p>
    </form>
  );
}

/** Замість форми, коли запит завершено. */
function FinalDecision({ request }: { request: ApplicationDetails }) {
  const { status, meeting_at, owner_comment } = request;
  return (
    <div className="decision-fields">
      <p>{status.name}. Запит завершено, змінити його вже не можна.</p>
      {meeting_at && <p>Знайомство: {formatMeeting(meeting_at)}</p>}
      {owner_comment && <p className="decision-comment">Коментар: {owner_comment}</p>}
    </div>
  );
}
