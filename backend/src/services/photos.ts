import { randomUUID } from "node:crypto";
import { db } from "./auth.js";

// Самі файли лежать у Supabase Storage, а в таблиці animal_photos є лише посилання на них.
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

/** Зберігає головне фото тварини: файл у сховище, посилання в animal_photos. */
export async function savePhoto(animalId: number, photo: Photo) {
  // Випадкова назва, щоб файли з однаковими іменами не замінили один одного
  const path = `${animalId}/${randomUUID()}.${PHOTO_TYPES[photo.mimetype]}`;
  await upload(path, photo);

  const storage = db().storage.from(BUCKET);
  const url = storage.getPublicUrl(path).data.publicUrl;
  const { error } = await db().from("animal_photos").insert({ animal_id: animalId, url, is_main: true });
  if (error) {
    await storage.remove([path]);
    throw error;
  }
}
