import { useNavigate, useParams } from "react-router-dom";
import { apiPostForm } from "../../api/client";
import { AuthCard } from "../../components/AuthCard/AuthCard";
import { ChoiceRow } from "../../components/ChoiceRow/ChoiceRow";
import { Message } from "../../components/Message/Message";
import { PhotoField } from "../../components/PhotoField/PhotoField";
import { useApi } from "../../hooks/useApi";
import { useForm } from "../../hooks/useForm";
import { formatReport, moodOptions } from "../../lib/format";
import type { Application } from "../../types";
import "./ReportPage.css";

const ADOPTED = 5; // номер із таблиці application_statuses

/** «Звіт про адаптацію»: після усиновлення людина розповідає, як тварині в новому домі. */
export function ReportPage() {
  const { id } = useParams();
  // Чужий запит backend не віддасть, тоді тут буде «Запит не знайдено»
  const { data: application, error } = useApi<Application>(`/account/applications/${id}`);

  if (!application) {
    return (
      <AuthCard title="Звіт про адаптацію" animal="cat" width="large">
        <Message>{error ?? "Завантажуємо…"}</Message>
      </AuthCard>
    );
  }
  const { animal, status } = application;

  return (
    <AuthCard title={`${animal.name}: як справи?`} animal={animal.species.code} width="large">
      {status.id === ADOPTED ? (
        <ReportForm application={application} />
      ) : (
        <Message>Звіт можна надіслати, коли тварину вже усиновлено.</Message>
      )}
    </AuthCard>
  );
}

function ReportForm({ application: { id, animal, reports } }: { application: Application }) {
  const navigate = useNavigate();
  // Через фото надсилаємо саму форму, а не JSON
  const { message, sending, handleSubmit } = useForm(async (_data, form) => {
    await apiPostForm(`/account/applications/${id}/reports`, form);
    navigate("/account");
  });

  return (
    <form onSubmit={handleSubmit}>
      {reports[0] && <p className="report-last">Минулий звіт: {formatReport(reports[0])}</p>}
      {/* Назви полів (name) такі самі, як колонки в таблиці adaptation_reports */}
      <div className="report-fields">
        <ChoiceRow
          label={animal.sex === "female" ? "Як вона почувається?" : "Як він почувається?"}
          name="mood"
          options={moodOptions}
        />
        <label>
          <span className="form-label">Що нового?</span>
          <textarea
            name="description"
            rows={4}
            maxLength={2000}
            placeholder="Як їсть, спить, грається, до чого вже звикає"
            className="field"
            required
          />
        </label>
        <div>
          <span className="form-label">Фото, за бажанням</span>
          <PhotoField name="photo" />
        </div>
      </div>
      <div className="form-actions">
        <button type="submit" disabled={sending} className="button button-large">
          {sending ? "Надсилаємо…" : "Надіслати звіт"}
        </button>
      </div>
      <p role="status">{message && <span className="form-message">{message}</span>}</p>
    </form>
  );
}
