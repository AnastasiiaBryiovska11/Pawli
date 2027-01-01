import { useEffect, useRef, useState } from "react";
import { useApi } from "../../hooks/useApi";
import type { Animal } from "../../types";
import { AnimalCard } from "../AnimalCard/AnimalCard";
import { Message } from "../Message/Message";
import "./AnimalSlider.css";

// Скільки тварин можна прогорнути. Решта є в каталозі
const MAX_ANIMALS = 12;

/** Ряд тварин на головній, який гортають стрілочками, а на телефоні пальцем. */
export function AnimalSlider() {
  const { data, error } = useApi<Animal[]>("/animals");
  const list = useRef<HTMLUListElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  /** Перевіряє, чи є ще тварини ліворуч і праворуч від видимих. */
  function updateArrows() {
    if (!list.current) return;
    const { scrollLeft, clientWidth, scrollWidth } = list.current;
    // 2 пікселі запасу: браузер може округлити scrollLeft
    setCanGoBack(scrollLeft > 2);
    setCanGoForward(scrollLeft + clientWidth < scrollWidth - 2);
  }

  // Перевіряємо, коли тварини завантажилися і коли змінилася ширина вікна
  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [data]);

  /** Гортає на ширину видимої частини: 1 - вперед, -1 - назад. */
  function scroll(direction: 1 | -1) {
    if (!list.current) return;
    list.current.scrollBy({ left: direction * list.current.clientWidth });
  }

  if (error) return <Message>{error}</Message>;
  if (!data) return <Message>Завантажуємо тварин…</Message>;
  if (data.length === 0) return <Message>Поки що тут нікого немає.</Message>;

  return (
    <div className="animal-slider">
      <ul ref={list} onScroll={updateArrows} className="animal-slider-list">
        {data.slice(0, MAX_ANIMALS).map((animal) => (
          <li key={animal.id} className="animal-slider-item">
            <AnimalCard animal={animal} />
          </li>
        ))}
      </ul>
      <button
        type="button"
        aria-label="Попередні тварини"
        disabled={!canGoBack}
        onClick={() => scroll(-1)}
        className="animal-slider-arrow animal-slider-back"
      >
        <ArrowIcon />
      </button>
      <button
        type="button"
        aria-label="Наступні тварини"
        disabled={!canGoForward}
        onClick={() => scroll(1)}
        className="animal-slider-arrow animal-slider-forward"
      >
        <ArrowIcon />
      </button>
    </div>
  );
}

/** Стрілочка вправо. Ліву повертає CSS. */
function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="animal-slider-icon"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 5q3 4 7 7q-4 3-7 7" />
    </svg>
  );
}
