import { useApi } from "../../hooks/useApi";
import { formatCount } from "../../lib/format";
import type { Animal } from "../../types";
import { AnimalCard } from "../AnimalCard/AnimalCard";
import { Message } from "../Message/Message";
import "./AnimalGrid.css";

interface Props {
  /** Параметри запиту, наприклад "species=dog&sex=male" */
  query?: string;
  limit?: number;
  showCount?: boolean;
  /** Кількість колонок на широкому екрані */
  columns?: 3 | 4;
}

/** Завантажує тварин і показує їх сіткою карток. */
export function AnimalGrid({ query = "", limit, showCount = false, columns = 3 }: Props) {
  const { data, error } = useApi<Animal[]>(`/animals?${query}`);

  if (error) return <Message>{error}</Message>;
  if (!data) return <Message>Завантажуємо тварин…</Message>;
  if (data.length === 0) return <Message>Нікого не знайдено. Спробуй змінити фільтри.</Message>;

  return (
    <>
      {showCount && <p className="animal-grid-count">{formatCount(data.length)}</p>}
      <div className={columns === 4 ? "animal-grid" : "animal-grid animal-grid-three"}>
        {data.slice(0, limit).map((animal) => (
          <AnimalCard key={animal.id} animal={animal} />
        ))}
      </div>
    </>
  );
}
