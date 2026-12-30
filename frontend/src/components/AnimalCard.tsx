import { Link } from "react-router-dom";
import { formatAge, formatSex, formatSpecies } from "../lib/format";
import type { Animal } from "../types";
import { AnimalOwner } from "./AnimalOwner";
import { AnimalPhoto } from "./AnimalPhoto";

/** Картка тварини: головна, каталог, сторінка притулку, підбір. */
export function AnimalCard({ animal }: { animal: Animal }) {
  return (
    <article className="text-center">
      <Link to={`/animals/${animal.id}`} className="group block">
        <AnimalPhoto
          animal={animal}
          className="mx-auto aspect-square w-full max-w-60 rounded-full transition-transform group-hover:scale-105 motion-reduce:transition-none"
        />
        <h3 className="mt-4 text-3xl leading-tight font-black">{animal.name}</h3>
        <p>
          {formatSpecies(animal.species.name, animal.sex)}, {formatSex(animal.sex).toLowerCase()}
        </p>
        <p>
          {formatAge(animal.birth_date)}
          {animal.owner.city && `, ${animal.owner.city}`}
        </p>
      </Link>
      <p className="mt-1">
        <AnimalOwner owner={animal.owner} linkClassName="text-link" />
      </p>
    </article>
  );
}
