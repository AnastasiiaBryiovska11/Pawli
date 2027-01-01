import { HttpError } from "../middleware/errors.js";
import type { NewReport } from "../types.js";
import { getSent, STATUS } from "./applications.js";
import { db } from "./auth.js";
import { notify } from "./notifications.js";
import { type Photo, uploadPhoto } from "./photos.js";

/** Людина розповідає, як тварина звикає до нового дому. */
export async function createReport(userId: string, applicationId: number, report: NewReport, photo?: Photo) {
  // getSent знаходить лише власні запити людини, тому звіт до чужого запиту додати не можна
  const { status, animal } = await getSent(userId, applicationId);
  if (status.id !== STATUS.adopted) throw new HttpError(409, "Звіт можна надіслати, коли тварину вже усиновлено");

  const file = photo && (await uploadPhoto(`reports/${applicationId}`, photo));
  const { error } = await db()
    .from("adaptation_reports")
    .insert({ ...report, application_id: applicationId, photo_url: file?.url ?? null });
  if (error) {
    // Звіт не записався, тож і файл у сховищі не потрібен
    await file?.remove();
    throw error;
  }
  await notify([{ account_id: animal.owner.id, application_id: applicationId, type: "new_report" }]);
}
