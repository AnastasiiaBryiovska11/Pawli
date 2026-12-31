import type { Animal } from "../types";

const colors = ["bg-sky", "bg-peach", "bg-pink", "bg-leaf"];

/** Фото тварини з бази. Поки фото немає, показує кольорове тло зі значком. */
export function AnimalPhoto({ animal, className = "" }: { animal: Animal; className?: string }) {
  const photo = animal.photos[0];
  if (photo) {
    return <img src={photo.url} alt={animal.name} className={`object-cover ${className}`} />;
  }
  return (
    <div
      className={`grid place-items-center ${colors[animal.id % colors.length]} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-1/4 fill-none stroke-white stroke-4">
        <rect x="8" y="12" width="48" height="40" rx="8" />
        <circle cx="22" cy="26" r="5" className="fill-white stroke-none" />
        <path d="M10 46l14-12 9 8 9-10 13 13" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
