import { useApi } from "../../hooks/useApi";
import { formatCount } from "../../lib/format";
import type { Animal } from "../../types";
import { AnimalCard } from "../AnimalCard/AnimalCard";
import { Message } from "../Message/Message";
import "./AnimalGrid.css";

interface Props {
  /** Параметри запиту, наприклад "species=dog&sex=male" */
  query?: string;
  showCount?: boolean;
}

/** Завантажує тварин і показує їх сіткою карток. */
export function AnimalGrid({ query = "", showCount = false }: Props) {
  const { data, error } = useApi<Animal[]>(`/animals?${query}`);

  if (error) return <Message>{error}</Message>;
  if (!data) return <Message>Завантажуємо тварин…</Message>;
  if (data.length === 0) return <Message>Нікого не знайдено. Спробуй змінити фільтри.</Message>;

  return (
    <>
      {showCount && <p className="animal-grid-count">{formatCount(data.length)}</p>}
      <div className="animal-grid animal-grid-three">
        {data.map((animal) => (
          <AnimalCard key={animal.id} animal={animal} />
        ))}
      </div>
    </>
  );
}
