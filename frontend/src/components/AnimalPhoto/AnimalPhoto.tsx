import type { Animal } from "../../types";
import { PhotoIcon } from "../PhotoIcon/PhotoIcon";
import "./AnimalPhoto.css";

const colors = ["animal-photo-sky", "animal-photo-peach", "animal-photo-pink", "animal-photo-leaf"];

/** Фото тварини з бази. Поки фото немає, показує кольорове тло зі значком. */
export function AnimalPhoto({ animal, className = "" }: { animal: Animal; className?: string }) {
  const photo = animal.photos[0];
  if (photo) {
    return <img src={photo.url} alt={animal.name} className={`animal-photo ${className}`} />;
  }
  return (
    <div
      className={`animal-photo-empty ${colors[animal.id % colors.length]} ${className}`}
      aria-hidden="true"
    >
      <PhotoIcon />
    </div>
  );
}
