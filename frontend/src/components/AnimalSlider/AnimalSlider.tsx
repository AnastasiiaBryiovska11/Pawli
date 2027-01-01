import { useApi } from "../../hooks/useApi";
import type { Animal } from "../../types";
import { AnimalCard } from "../AnimalCard/AnimalCard";
import { Message } from "../Message/Message";
import { Slider } from "../Slider/Slider";

// Скільки тварин можна прогорнути. Решта є в каталозі
const MAX_ANIMALS = 12;

/** Завантажує тварин і показує їх рядом, який можна гортати. */
export function AnimalSlider() {
  const { data, error } = useApi<Animal[]>("/animals");

  if (error) return <Message>{error}</Message>;
  if (!data) return <Message>Завантажуємо тварин…</Message>;
  if (data.length === 0) return <Message>Поки що тут нікого немає.</Message>;

  return (
    <Slider>
      {data.slice(0, MAX_ANIMALS).map((animal) => (
        <AnimalCard key={animal.id} animal={animal} />
      ))}
    </Slider>
  );
}
