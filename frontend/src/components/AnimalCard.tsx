import { Link } from "react-router-dom";
import { formatAge, formatSex, formatSpecies } from "../lib/format";
import type { Animal } from "../types";
import { AnimalOwner } from "./AnimalOwner";
import { AnimalPhoto } from "./AnimalPhoto";
import { MatchBadge } from "./MatchBadge";

/** Картка тварини: головна, каталог, сторінка притулку, підбір. */
export function AnimalCard({ animal }: { animal: Animal }) {
  return (
    <article className="text-center">
      <Link to={`/animals/${animal.id}`} className="group block">
        <div className="relative mx-auto max-w-60 transition-transform group-hover:scale-105 motion-reduce:transition-none">
          <AnimalPhoto animal={animal} className="aspect-square w-full rounded-full" />
          {animal.match && <MatchBadge percent={animal.match.percent} />}
        </div>
        <h3 className="mt-4 text-3xl leading-tight font-black">{animal.name}</h3>
        <p>
          {formatSpecies(animal.species.name, animal.sex)}, {formatSex(animal.sex).toLowerCase()}
        </p>
        <p>
          {formatAge(animal.birth_date)}
          {animal.owner.city && `, ${animal.owner.city}`}
        </p>
        {animal.match?.not_for_children && <p className="font-black">Не підходить для дітей</p>}
      </Link>
      <p className="mt-1">
        <AnimalOwner owner={animal.owner} linkClassName="text-link" />
      </p>
    </article>
  );
}
