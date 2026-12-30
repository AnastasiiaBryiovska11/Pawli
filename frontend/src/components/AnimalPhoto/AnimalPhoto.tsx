import type { Animal } from "../../types";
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
      <svg viewBox="0 0 64 64" className="animal-photo-icon">
        <rect x="8" y="12" width="48" height="40" rx="8" />
        <circle cx="22" cy="26" r="5" />
        <path d="M10 46l14-12 9 8 9-10 13 13" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
