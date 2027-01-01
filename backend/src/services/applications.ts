import { HttpError } from "../middleware/errors.js";
import type { Account, AnimalStatus, Application, ApplicationDetails, Decision, NewApplication } from "../types.js";
import { getAnswers } from "./account.js";
import { ANIMAL_FIELDS, getAnimal } from "./animals.js";
import { db } from "./auth.js";
import { calculateMatch } from "./match.js";
import { notify } from "./notifications.js";

// Номери з таблиці application_statuses
export const STATUS = { new: 1, inReview: 2, meeting: 3, approved: 4, adopted: 5, rejected: 6 };
// Запит ще не завершено, тому його статус можна змінити
const ACTIVE = [STATUS.new, STATUS.inReview, STATUS.meeting, STATUS.approved];

// Запит разом із назвою статусу і твариною - одним зверненням до бази.
// Після ! стоїть колонка, через яку пов'язані таблиці.
// inner: без тварини запит не потрібен, тож можна фільтрувати за її власником.
const APPLICATION_FIELDS = `
  id, match_percent, meeting_at, owner_comment, created_at,
  status:application_statuses!status_id(id, name),
  cancel_reason:cancel_reasons(name),
  animal:animals!inner(${ANIMAL_FIELDS}),
  reports:adaptation_reports(id, mood, description, photo_url, created_at)
`;

/** Знаходить запити, у яких колонка column дорівнює id. Найновіші йдуть першими. */
async function listApplications(column: "user_id" | "animal.owner_id", id: string): Promise<Application[]> {
  const { data, error } = await db()
    .from("applications")
    .select(`${APPLICATION_FIELDS}, user:accounts!user_id(id, name)`)
    .eq(column, id)
    .order("created_at", { ascending: false })
    // Головне фото тварини йде першим
    .order("is_main", { referencedTable: "animal.photos", ascending: false })
    .order("id", { referencedTable: "reports", ascending: false })
    .overrideTypes<Application[], { merge: false }>();
  if (error) throw error;
  return data;
}

/** Запити, які людина надіслала сама. */
export const listSent = (userId: string) => listApplications("user_id", userId);

/** Один запит, який людина надіслала сама. Чужий запит для неї не існує, тому 404. */
export async function getSent(userId: string, id: number): Promise<Application> {
  const { data, error } = await db()
    .from("applications")
    .select(`${APPLICATION_FIELDS}, user:accounts!user_id(id, name)`)
    .eq("id", id)
    .eq("user_id", userId)
    .order("is_main", { referencedTable: "animal.photos", ascending: false })
    .order("id", { referencedTable: "reports", ascending: false })
    .maybeSingle<Application>();
  if (error) throw error;
  if (!data) throw new HttpError(404, "Запит не знайдено");
  return data;
}

/** Запити на тварин цього власника. Чужих запитів він не бачить. */
export const listReceived = (ownerId: string) => listApplications("animal.owner_id", ownerId);

/** Один запит на тварину цього власника. Чужий запит для нього не існує, тому 404. */
export async function getReceived(ownerId: string, id: number): Promise<ApplicationDetails> {
  const { data, error } = await db()
    .from("applications")
    .select(`
      ${APPLICATION_FIELDS}, motivation, preferred_time,
      user:accounts!user_id(id, name, phone, city),
      history:application_history(id, changed_at, status:application_statuses(name))
    `)
    .eq("id", id)
    .eq("animal.owner_id", ownerId)
    .order("is_main", { referencedTable: "animal.photos", ascending: false })
    .order("id", { referencedTable: "history" })
    .order("id", { referencedTable: "reports", ascending: false })
    .maybeSingle<ApplicationDetails>();
  if (error) throw error;
  if (!data) throw new HttpError(404, "Запит не знайдено");

  // Пошта лежить в auth.users, а відповіді в match_answers
  const { data: auth, error: authError } = await db().auth.admin.getUserById(data.user.id);
  if (authError) throw authError;
  return {
    ...data,
    user: { ...data.user, email: auth.user.email! },
    answers: await getAnswers(data.user.id),
  };
}

/** Записує в історію, хто і який статус поставив. */
async function addHistory(applicationIds: number[], status_id: number, changed_by: string) {
  const rows = applicationIds.map((application_id) => ({ application_id, status_id, changed_by }));
  const { error } = await db().from("application_history").insert(rows);
  if (error) throw error;
}

/** Людина подає запит на усиновлення. */
export async function createApplication(account: Account, form: NewApplication): Promise<{ id: number }> {
  if (account.role !== "user") throw new HttpError(403, "Запит може подати лише людина, а не притулок");
  if (!account.phone) throw new HttpError(400, "Вкажи телефон, щоб з тобою могли зв’язатися");

  const animal = await getAnimal(form.animal_id);
  if (!animal) throw new HttpError(404, "Тварину не знайдено");
  if (animal.owner.id === account.id) throw new HttpError(403, "Це твоя тварина");
  if (animal.status !== "available") throw new HttpError(409, "На цю тварину зараз не приймають запитів");

  // Відсоток записуємо в запит: якщо людина потім змінить відповіді, тут лишиться той, що був
  const answers = await getAnswers(account.id);
  const match_percent = answers ? calculateMatch(answers, animal).percent : null;

  const { data, error } = await db()
    .from("applications")
    .insert({ ...form, user_id: account.id, match_percent })
    .select("id")
    .single<{ id: number }>();
  // 23505: у базі є правило one_active_application, один активний запит на ту саму тварину
  if (error?.code === "23505") throw new HttpError(409, "Запит на цю тварину вже надіслано");
  if (error) throw error;

  await addHistory([data.id], STATUS.new, account.id);
  await notify([{ account_id: animal.owner.id, application_id: data.id, type: "new_request" }]);
  return data;
}

/** Каже людям, що статус їхнього запиту змінився. */
const notifyStatus = (rows: { id: number; user_id: string }[], status_id: number) =>
  notify(rows.map((row) => ({ account_id: row.user_id, application_id: row.id, type: "status_changed", status_id })));

/** Власник тварини вирішує, що робити із запитом. */
export async function decide(ownerId: string, id: number, decision: Decision) {
  const { data: current, error } = await db()
    .from("applications")
    .select("status_id, animal_id, user_id, animal:animals!inner(owner_id)")
    .eq("id", id)
    .eq("animal.owner_id", ownerId)
    .maybeSingle<{ status_id: number; animal_id: number; user_id: string }>();
  if (error) throw error;
  if (!current) throw new HttpError(404, "Запит не знайдено");

  const { status_id } = decision;
  if (status_id === STATUS.approved || status_id === STATUS.adopted) await checkNoOtherApproved(current.animal_id, id);

  // Умова ACTIVE стоїть у самому UPDATE, тому завершений запит не зміниться, навіть якщо натиснути двічі
  const { data: updated, error: updateError } = await db()
    .from("applications")
    .update(decision)
    .eq("id", id)
    .in("status_id", ACTIVE)
    .select("id");
  if (updateError) throw updateError;
  if (updated.length === 0) throw new HttpError(409, "Цей запит уже завершено, змінити його не можна");

  // Якщо змінився лише коментар чи час, нового рядка в історії і сповіщення не треба
  if (status_id !== current.status_id) {
    await addHistory([id], status_id, ownerId);
    await notifyStatus([{ id, user_id: current.user_id }], status_id);
  }
  if (status_id === STATUS.adopted) await rejectOthers(current.animal_id, ownerId);
  await updateAnimalStatus(current.animal_id);
}

/** Тварину не можна пообіцяти двом людям одночасно. */
async function checkNoOtherApproved(animalId: number, id: number) {
  const { data, error } = await db()
    .from("applications")
    .select("id")
    .eq("animal_id", animalId)
    .eq("status_id", STATUS.approved)
    .neq("id", id);
  if (error) throw error;
  if (data.length > 0) throw new HttpError(409, "Для цієї тварини вже схвалено інший запит. Спершу відхили його");
}

/** Тварина вже має дім, тому решту активних запитів на неї відхиляємо. */
async function rejectOthers(animalId: number, ownerId: string) {
  const { data, error } = await db()
    .from("applications")
    .update({ status_id: STATUS.rejected })
    .eq("animal_id", animalId)
    .in("status_id", ACTIVE)
    .select("id, user_id");
  if (error) throw error;
  if (data.length === 0) return;
  await addHistory(data.map((row) => row.id), STATUS.rejected, ownerId);
  await notifyStatus(data, STATUS.rejected);
}

/** Статус тварини залежить від запитів на неї: усиновлена, зарезервована або знову доступна. */
export async function getAnimalStatus(animalId: number): Promise<AnimalStatus> {
  const { data, error } = await db()
    .from("applications")
    .select("status_id")
    .eq("animal_id", animalId)
    .in("status_id", [STATUS.meeting, STATUS.approved, STATUS.adopted]);
  if (error) throw error;

  const adopted = data.some((row) => row.status_id === STATUS.adopted);
  return adopted ? "adopted" : data.length > 0 ? "reserved" : "available";
}

async function updateAnimalStatus(animalId: number) {
  const status = await getAnimalStatus(animalId);
  // Приховану тварину не показуємо знову самі
  const { error } = await db()
    .from("animals")
    .update({ status })
    .eq("id", animalId)
    .neq("status", "hidden");
  if (error) throw error;
}
