import { useApi } from "../../hooks/useApi";
import type { Animal } from "../../types";
import { AnimalCard } from "../AnimalCard/AnimalCard";
import { Message } from "../Message/Message";
import "./AnimalGrid.css";

interface Props {
  /** Параметри запиту, наприклад "shelter=<id притулку>" */
  query: string;
  /** Що написати, коли тварин немає */
  emptyText: string;
}

/** Завантажує тварин і показує їх сіткою карток. */
export function AnimalGrid({ query, emptyText }: Props) {
  const { data, error } = useApi<Animal[]>(`/animals?${query}`);

  if (error) return <Message>{error}</Message>;
  if (!data) return <Message>Завантажуємо тварин…</Message>;
  if (data.length === 0) return <Message>{emptyText}</Message>;

  return (
    <div className="animal-grid animal-grid-three">
      {data.map((animal) => (
        <AnimalCard key={animal.id} animal={animal} />
      ))}
    </div>
  );
}
