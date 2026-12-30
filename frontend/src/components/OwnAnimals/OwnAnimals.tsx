import { Link } from "react-router-dom";
import { formatAge, formatSpecies } from "../../lib/format";
import type { Animal } from "../../types";
import { AnimalPhoto } from "../AnimalPhoto/AnimalPhoto";
import { AnimalBadge } from "../StatusBadge/StatusBadge";
import "./OwnAnimals.css";

/** Тварини, яких виставив цей акаунт. Є в кабінеті притулку і людини. */
export function OwnAnimals({ title, animals }: { title: string; animals: Animal[] }) {
  return (
    <section>
      <div className="own-animals-top">
        <h2 className="section-title">{title}</h2>
        <Link to="/account/animals/new" className="button button-large">Додати тварину</Link>
      </div>
      {animals.length === 0 && <p className="own-animals-empty">Тут поки порожньо. Додай першу тварину, якій шукаєш дім.</p>}
      <ul className="animal-grid own-animals-list">
        {animals.map((animal) => (
          <li key={animal.id} className="own-animal">
            <AnimalPhoto animal={animal} className="photo-circle own-animal-photo" />
            <h3 className="card-title own-animal-name">{animal.name}</h3>
            <p className="own-animal-info">
              {formatSpecies(animal.species.name, animal.sex)}, {formatAge(animal.birth_date)}
            </p>
            <AnimalBadge status={animal.status} />
            <p className="own-animal-edit">
              <Link to={`/account/animals/${animal.id}`} className="text-link">Редагувати</Link>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
