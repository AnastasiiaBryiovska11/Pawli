import { type ChangeEvent, useEffect, useState } from "react";
import { photoProblem, photoTypes } from "../../lib/photo";
import type { Animal } from "../../types";
import { PlusIcon } from "../PlusIcon/PlusIcon";
import "./OtherPhotosField.css";

// Стільки ж дозволяє backend
const maxPhotos = 5;

interface Props {
  /** Фото, які вже збережено */
  saved: Animal["photos"];
  /** Нові файли. Вони лежать у формі, бо надсилає їх вона */
  files: File[];
  onChange: (files: File[]) => void;
}

/** «Інші фото»: кілька маленьких кіл. Зміни діють лише після збереження форми. */
export function OtherPhotosField({ saved, files, onChange }: Props) {
  const [removed, setRemoved] = useState<number[]>([]);
  const [error, setError] = useState("");

  const left = saved.filter((photo) => !removed.includes(photo.id));
  const free = maxPhotos - left.length - files.length;

  function handleAdd(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const chosen = Array.from(input.files ?? []);
    input.value = ""; // щоб той самий файл можна було вибрати ще раз
    const good = chosen.filter((file) => !photoProblem(file));
    const bad = chosen.find(photoProblem);

    if (bad) setError(`${bad.name}: ${photoProblem(bad)}`);
    else setError(good.length > free ? `Можна додати до ${maxPhotos} фото, решту не взяли` : "");
    onChange([...files, ...good.slice(0, free)]);
  }

  /** Місце звільнилося, тому старе пояснення вже не потрібне. */
  function handleRemove(remove: () => void) {
    setError("");
    remove();
  }

  return (
    <div className="form-wide">
      <span className="form-label">Інші фото</span>
      <p>До {maxPhotos} фото. Їх видно на сторінці тварини, а на картках лише головне.</p>
      <div className="other-photos-field">
        {left.map((photo) => (
          <div key={photo.id} className="other-photos-item">
            <img src={photo.url} alt="Збережене фото" className="other-photos-image" />
            <RemoveButton onClick={() => handleRemove(() => setRemoved([...removed, photo.id]))} />
          </div>
        ))}
        {files.map((file, index) => (
          <div key={index} className="other-photos-item">
            <FilePreview file={file} />
            <RemoveButton onClick={() => handleRemove(() => onChange(files.filter((f) => f !== file)))} />
          </div>
        ))}
        {free > 0 && (
          <label className="focus-frame other-photos-add">
            <PlusIcon />
            <span className="sr-only">Додати інші фото</span>
            {/* Без name: файли додає до форми AnimalForm */}
            <input type="file" accept={photoTypes} multiple onChange={handleAdd} className="sr-only" />
          </label>
        )}
      </div>
      {/* Так backend дізнається, які збережені фото прибрати */}
      {removed.map((id) => <input key={id} type="hidden" name="removed_photos" value={id} />)}
      <p role="status">{error && <span className="other-photos-error">{error}</span>}</p>
    </div>
  );
}

/** Показує вибраний файл ще до збереження. */
function FilePreview({ file }: { file: File }) {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    // Тимчасова адреса файлу. Звільняємо її, коли фото прибрали або форму закрили
    const address = URL.createObjectURL(file);
    setUrl(address);
    return () => URL.revokeObjectURL(address);
  }, [file]);

  return <img src={url} alt={file.name} className="other-photos-image" />;
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" aria-label="Прибрати фото" onClick={onClick} className="other-photos-remove">
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3 3l10 10M13 3L3 13" strokeLinecap="round" />
      </svg>
    </button>
  );
}
