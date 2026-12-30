import type { Decision, NewApplication } from "../types.js";
import { type Body, checkLength, HttpError, optional, parseId, text } from "./errors.js";

/** Перевіряє форму «Запит на усиновлення». */
export function newApplication(body: Body): NewApplication {
  checkLength(body);
  return {
    animal_id: parseId(body?.animal_id),
    motivation: text(body, "motivation", "Чому ти хочеш забрати цю тварину"),
    preferred_time: text(body, "preferred_time", "Коли тобі зручно познайомитися"),
  };
}

/** Перевіряє рішення власника. */
export function applicationDecision(body: Body): Decision {
  checkLength(body);
  const status_id = Number(body?.status_id);
  // Власник обирає статуси 2-6. «Новий» (1) ставить сайт, а «Скасовано» (7) може лише автор запиту
  if (!Number.isInteger(status_id) || status_id < 2 || status_id > 6) throw new HttpError(400, "Обери статус");

  const meeting = optional(body?.meeting_at);
  if (status_id === 3 && !meeting) throw new HttpError(400, "Вкажи, коли знайомство");
  if (meeting && Number.isNaN(Date.parse(meeting))) throw new HttpError(400, "Перевір час знайомства");

  return {
    status_id,
    meeting_at: meeting && new Date(meeting).toISOString(),
    owner_comment: optional(body?.owner_comment),
  };
}
