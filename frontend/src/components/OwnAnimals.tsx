import { Link } from "react-router-dom";
import { formatAge, formatSpecies } from "../lib/format";
import type { Animal } from "../types";
import { AnimalPhoto } from "./AnimalPhoto";
import { AnimalBadge } from "./StatusBadge";

/** Тварини, яких виставив цей акаунт. Є в кабінеті притулку і людини. */
export function OwnAnimals({ title, animals }: { title: string; animals: Animal[] }) {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="sm:text-[44px]">{title}</h2>
        <Link to="/account/animals/new" className="button px-9 py-4 text-xl">Додати тварину</Link>
      </div>
      {animals.length === 0 && <p className="mt-8">Тут поки порожньо. Додай першу тварину, якій шукаєш дім.</p>}
      <ul className="mt-9 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {animals.map((animal) => (
          <li key={animal.id} className="text-center">
            <AnimalPhoto animal={animal} className="mx-auto aspect-square w-full max-w-60 rounded-full" />
            <h3 className="mt-3 text-3xl leading-tight font-black">{animal.name}</h3>
            <p className="mb-2">
              {formatSpecies(animal.species.name, animal.sex)}, {formatAge(animal.birth_date)}
            </p>
            <AnimalBadge status={animal.status} />
            <p className="mt-2">
              <Link to={`/account/animals/${animal.id}`} className="text-link">Редагувати</Link>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
