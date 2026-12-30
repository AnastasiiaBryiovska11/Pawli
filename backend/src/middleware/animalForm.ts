import type { RequestHandler } from "express";
import multer from "multer";
import { PHOTO_MAX_MB, PHOTO_TYPES } from "../services/photos.js";
import type { NewAnimal } from "../types.js";
import { checkLength, HttpError, optional, parseId, text } from "./errors.js";

type Body = Record<string, unknown> | undefined;

// Форма з файлом приходить не як JSON, а як multipart/form-data. Її розбирає multer:
// текстові поля кладе в req.body, а фото в req.file. На диск нічого не пишемо.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: PHOTO_MAX_MB * 1024 * 1024 },
  fileFilter: (_req, file, done) => {
    if (file.mimetype in PHOTO_TYPES) done(null, true);
    else done(new HttpError(400, "Фото має бути у форматі JPG, PNG або WebP"));
  },
}).single("photo");

export const readPhoto: RequestHandler = (req, res, next) => {
  upload(req, res, (err) => {
    const tooBig = err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE";
    next(tooBig ? new HttpError(400, `Фото завелике, вибери файл до ${PHOTO_MAX_MB} МБ`) : err);
  });
};

/** Номер варіанта, наприклад розмір від 1 до 3. */
function choice(body: Body, field: string, label: string, min: number, max: number): number {
  const value = Number(text(body, field, label));
  if (!Number.isInteger(value) || value < min || value > max) throw new HttpError(400, `Перевір поле «${label}»`);
  return value;
}

/** Відповідь «Так» або «Ні». */
function yesNo(body: Body, field: string, label: string): boolean {
  const value = text(body, field, label);
  if (value !== "true" && value !== "false") throw new HttpError(400, `Перевір поле «${label}»`);
  return value === "true";
}

/** Те саме, але можна «Не знаю»: у базу йде null, і підбір пропустить цей критерій. */
function yesNoUnknown(body: Body, field: string, label: string): boolean | null {
  return body?.[field] === "unknown" ? null : yesNo(body, field, label);
}

function birthDate(body: Body): string {
  const value = text(body, "birth_date", "Дата народження");
  const time = Date.parse(`${value}T00:00:00Z`);
  // Date.parse приймає 31 лютого як 3 березня, тому порівнюємо з тим, що ввели
  const exists = !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
  if (!exists || value < "1950-01-01") throw new HttpError(400, "Перевір дату народження");
  // Запас на добу: у Києві вже може бути завтра, коли на сервері ще сьогодні
  if (time > Date.now() + 24 * 60 * 60 * 1000) throw new HttpError(400, "Дата народження ще не настала");
  return value;
}

/** Перевіряє форму «Додати тварину» і готує рядок для таблиці animals. */
export function animalData(body: Body): NewAnimal {
  checkLength(body);
  return {
    name: text(body, "name", "Ім’я"),
    species_id: parseId(text(body, "species_id", "Тип")),
    breed: optional(body?.breed),
    birth_date: birthDate(body),
    color: optional(body?.color),
    size: choice(body, "size", "Розмір", 1, 3),
    description: text(body, "description", "Опис"),
    sex: choice(body, "sex", "Стать", 0, 1) as NewAnimal["sex"],
    vaccinated: yesNo(body, "vaccinated", "Щеплення"),
    sterilized: yesNo(body, "sterilized", "Стерилізація"),
    activity_level: choice(body, "activity_level", "Активність", 1, 3),
    indoor: yesNoUnknown(body, "indoor", "Може жити в домі"),
    trained: yesNoUnknown(body, "trained", "Привчена до лотка чи команд"),
    good_with_children: yesNoUnknown(body, "good_with_children", "Ладнає з дітьми"),
    good_with_pets: yesNoUnknown(body, "good_with_pets", "Ладнає з тваринами"),
    has_special_needs: yesNo(body, "has_special_needs", "Особливий догляд"),
  };
}
