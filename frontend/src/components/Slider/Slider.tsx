import { Children, type ReactNode, useEffect, useRef, useState } from "react";
import "./Slider.css";

interface Props {
  /** Картки, які треба гортати */
  children: ReactNode;
  /** Додатковий клас, якщо ряд має виглядати інакше */
  className?: string;
}

/** Ряд карток, який гортають стрілочками, а на телефоні пальцем. */
export function Slider({ children, className = "" }: Props) {
  const list = useRef<HTMLUListElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  /** Перевіряє, чи є ще картки ліворуч і праворуч від видимих. */
  function updateArrows() {
    if (!list.current) return;
    const { scrollLeft, clientWidth, scrollWidth } = list.current;
    // 2 пікселі запасу: браузер може округлити scrollLeft
    setCanGoBack(scrollLeft > 2);
    setCanGoForward(scrollLeft + clientWidth < scrollWidth - 2);
  }

  // Перевіряємо, коли змінилися картки і коли змінилася ширина вікна
  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [children]);

  /** Гортає на ширину видимої частини: 1 - вперед, -1 - назад. */
  function scroll(direction: 1 | -1) {
    if (!list.current) return;
    list.current.scrollBy({ left: direction * list.current.clientWidth });
  }

  return (
    <div className={`slider ${className}`}>
      <ul ref={list} onScroll={updateArrows} className="slider-list">
        {Children.map(children, (card) => (
          <li className="slider-item">{card}</li>
        ))}
      </ul>
      <button
        type="button"
        aria-label="Назад"
        disabled={!canGoBack}
        onClick={() => scroll(-1)}
        className="slider-arrow slider-back"
      >
        <ArrowIcon />
      </button>
      <button
        type="button"
        aria-label="Далі"
        disabled={!canGoForward}
        onClick={() => scroll(1)}
        className="slider-arrow slider-forward"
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
      className="slider-icon"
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
