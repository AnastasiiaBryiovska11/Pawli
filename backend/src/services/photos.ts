import { randomUUID } from "node:crypto";
import { HttpError } from "../middleware/errors.js";
import { db } from "./auth.js";

// Самі файли лежать у Supabase Storage, а в таблицях animal_photos, adaptation_reports і accounts є лише посилання на них.
const BUCKET = "animals";

/** Дозволені формати і розширення файлу для кожного. */
export const PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
export const PHOTO_MAX_MB = 10;
/** Скільки «Інших фото», крім головного, може мати тварина. */
export const OTHER_PHOTOS_MAX = 5;

/** Файл, який приніс multer: вміст і формат. */
export interface Photo {
  buffer: Buffer;
  mimetype: string;
}

/** Що змінити у фото тварини. */
export interface PhotoChanges {
  // Нове головне фото. Немає, якщо його не вибрали
  main?: Photo;
  // Нові «Інші фото»
  added: Photo[];
  // id тих «Інших фото», які треба прибрати
  removed: number[];
}

/** Кладе файл у сховище. Папку для фото (bucket) створює сам, коли її ще немає. */
async function upload(path: string, photo: Photo) {
  const send = () => db().storage.from(BUCKET).upload(path, photo.buffer, { contentType: photo.mimetype });

  let { error } = await send();
  if (error?.message === "Bucket not found") {
    // public: фото відкривається за посиланням, бо каталог бачать і гості
    const created = await db().storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: PHOTO_MAX_MB * 1024 * 1024,
      allowedMimeTypes: Object.keys(PHOTO_TYPES),
    });
    if (created.error) throw created.error;
    ({ error } = await send());
  }
  if (error) throw error;
}

/** Кладе фото в папку folder і повертає посилання. remove прибирає файл, якщо запис у базу не вдався. */
export async function uploadPhoto(folder: string, photo: Photo) {
  // Випадкова назва, щоб файли з однаковими іменами не замінили один одного
  const path = `${folder}/${randomUUID()}.${PHOTO_TYPES[photo.mimetype]}`;
  await upload(path, photo);

  const storage = db().storage.from(BUCKET);
  return { url: storage.getPublicUrl(path).data.publicUrl, remove: () => storage.remove([path]) };
}

/** Прибирає старий файл після заміни фото. Якщо посилання веде на інший сайт, у нашому сховищі такого файлу немає. */
export async function removePhoto(url: string) {
  const storage = db().storage.from(BUCKET);
  const root = storage.getPublicUrl("").data.publicUrl;
  if (!url.startsWith(root)) return;
  const { error } = await storage.remove([url.slice(root.length)]);
  // Нове фото вже збережено, тому через зайвий файл помилку людині не показуємо
  if (error) console.error(error);
}

/** Фото з Google лежить в auth.users, а не в accounts. Якщо його не вдалося взяти, сторінку однаково покажемо. */
export async function getGooglePhoto(id: string): Promise<string | null> {
  const { data } = await db().auth.admin.getUserById(id);
  return data.user?.user_metadata.avatar_url ?? null;
}

async function getMainPhoto(animalId: number) {
  const { data, error } = await db()
    .from("animal_photos")
    .select("id, url")
    .eq("animal_id", animalId)
    .eq("is_main", true)
    .maybeSingle<{ id: number; url: string }>();
  if (error) throw error;
  return data;
}

/** Зберігає головне фото тварини: файл у сховище, посилання в animal_photos. Старе фото, якщо було, замінює. */
async function savePhoto(animalId: number, photo: Photo) {
  const { url, remove } = await uploadPhoto(String(animalId), photo);
  let old: { id: number; url: string } | null = null;
  try {
    old = await getMainPhoto(animalId);
    // Головне фото в тварини одне: якщо воно вже є, міняємо посилання, якщо немає, додаємо рядок
    const { error } = old
      ? await db().from("animal_photos").update({ url }).eq("id", old.id)
      : await db().from("animal_photos").insert({ animal_id: animalId, url, is_main: true });
    if (error) throw error;
  } catch (err) {
    await remove();
    throw err;
  }

  if (old) await removePhoto(old.url);
}

/** Не дає зберегти більше «Інших фото», ніж можна. Перевіряємо до запису, щоб не зберегти половину. */
export async function checkPhotoCount(animalId: number, { added, removed }: PhotoChanges) {
  const { data, error } = await db()
    .from("animal_photos")
    .select("id")
    .eq("animal_id", animalId)
    .eq("is_main", false)
    .overrideTypes<{ id: number }[], { merge: false }>();
  if (error) throw error;

  const left = data.filter(({ id }) => !removed.includes(id));
  if (left.length + added.length > OTHER_PHOTOS_MAX) {
    throw new HttpError(400, `Можна додати до ${OTHER_PHOTOS_MAX} інших фото`);
  }
}

/** Прибирає «Інші фото»: спершу рядки з бази, потім самі файли. */
async function deletePhotos(animalId: number, ids: number[]) {
  const { data, error } = await db()
    .from("animal_photos")
    .delete()
    .in("id", ids)
    // Фото чужої тварини чи головне так прибрати не можна
    .eq("animal_id", animalId)
    .eq("is_main", false)
    .select("url")
    .overrideTypes<{ url: string }[], { merge: false }>();
  if (error) throw error;
  for (const { url } of data) await removePhoto(url);
}

/** Додає «Інші фото». Якщо головного в тварини немає, ним стає перше з них. */
async function addPhotos(animalId: number, photos: Photo[]) {
  const main = await getMainPhoto(animalId);
  const files: Awaited<ReturnType<typeof uploadPhoto>>[] = [];
  try {
    // По черзі, а не разом: перше фото може ще створювати bucket
    for (const photo of photos) files.push(await uploadPhoto(String(animalId), photo));
    const rows = files.map(({ url }, i) => ({ animal_id: animalId, url, is_main: !main && i === 0 }));
    const { error } = await db().from("animal_photos").insert(rows);
    if (error) throw error;
  } catch (err) {
    for (const file of files) await file.remove();
    throw err;
  }
}

/** Зберігає всі зміни у фото тварини. */
export async function savePhotos(animalId: number, { main, added, removed }: PhotoChanges) {
  if (removed.length > 0) await deletePhotos(animalId, removed);
  if (main) await savePhoto(animalId, main);
  if (added.length > 0) await addPhotos(animalId, added);
}
