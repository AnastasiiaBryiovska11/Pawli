import { Link } from "react-router-dom";
import { formatAge, formatSex, formatSpecies } from "../../lib/format";
import type { Animal } from "../../types";
import { AnimalOwner } from "../AnimalOwner/AnimalOwner";
import { AnimalPhoto } from "../AnimalPhoto/AnimalPhoto";
import { MatchBadge } from "../MatchBadge/MatchBadge";
import "./AnimalCard.css";

/** Картка тварини: головна, каталог, сторінка притулку, підбір. */
export function AnimalCard({ animal }: { animal: Animal }) {
  return (
    <article className="animal-card">
      <Link to={`/animals/${animal.id}`} className="animal-card-link">
        <div className="animal-card-photo">
          <AnimalPhoto animal={animal} className="photo-circle" />
          {animal.match && <MatchBadge percent={animal.match.percent} />}
        </div>
        <h3 className="card-title animal-card-name">{animal.name}</h3>
        <p>
          {formatSpecies(animal.species.name, animal.sex)}, {formatSex(animal.sex).toLowerCase()}
        </p>
        <p>
          {formatAge(animal.birth_date)}
          {animal.owner.city && `, ${animal.owner.city}`}
        </p>
        {animal.match?.not_for_children && <p className="animal-card-warning">Не підходить для дітей</p>}
      </Link>
      <p className="animal-card-owner">
        <AnimalOwner owner={animal.owner} linkClassName="text-link" />
      </p>
    </article>
  );
}
