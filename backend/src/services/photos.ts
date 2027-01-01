import { randomUUID } from "node:crypto";
import { db } from "./auth.js";

// Самі файли лежать у Supabase Storage, а в таблицях animal_photos і adaptation_reports є лише посилання на них.
const BUCKET = "animals";

/** Дозволені формати і розширення файлу для кожного. */
export const PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
export const PHOTO_MAX_MB = 10;

/** Файл, який приніс multer: вміст і формат. */
export interface Photo {
  buffer: Buffer;
  mimetype: string;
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

/** Зберігає фото до звіту про адаптацію. remove прибирає файл, якщо сам звіт не записався. */
export async function uploadReportPhoto(applicationId: number, photo: Photo) {
  const path = `reports/${applicationId}/${randomUUID()}.${PHOTO_TYPES[photo.mimetype]}`;
  await upload(path, photo);

  const storage = db().storage.from(BUCKET);
  return { url: storage.getPublicUrl(path).data.publicUrl, remove: () => storage.remove([path]) };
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
export async function savePhoto(animalId: number, photo: Photo) {
  // Випадкова назва, щоб файли з однаковими іменами не замінили один одного
  const path = `${animalId}/${randomUUID()}.${PHOTO_TYPES[photo.mimetype]}`;
  await upload(path, photo);

  const storage = db().storage.from(BUCKET);
  const url = storage.getPublicUrl(path).data.publicUrl;
  let old: { id: number; url: string } | null = null;
  try {
    old = await getMainPhoto(animalId);
    // Головне фото в тварини одне: якщо воно вже є, міняємо посилання, якщо немає, додаємо рядок
    const { error } = old
      ? await db().from("animal_photos").update({ url }).eq("id", old.id)
      : await db().from("animal_photos").insert({ animal_id: animalId, url, is_main: true });
    if (error) throw error;
  } catch (err) {
    await storage.remove([path]);
    throw err;
  }

  // Старий файл більше не потрібен. Якщо посилання вело на інший сайт, у нашому сховищі такого файлу немає
  const folder = url.slice(0, -path.length);
  if (old?.url.startsWith(folder)) {
    const { error } = await storage.remove([old.url.slice(folder.length)]);
    // Нове фото вже збережено, тому через зайвий файл помилку людині не показуємо
    if (error) console.error(error);
  }
}
