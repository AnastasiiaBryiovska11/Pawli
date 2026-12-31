import type { ReactNode } from "react";
import "./Message.css";

/** Повідомлення про завантаження, помилку або порожній список. */
export function Message({ children }: { children: ReactNode }) {
  return <p role="status" className="message">{children}</p>;
}
