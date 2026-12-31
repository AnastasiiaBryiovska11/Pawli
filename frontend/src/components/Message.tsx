import type { ReactNode } from "react";

/** Повідомлення про завантаження, помилку або порожній список. */
export function Message({ children }: { children: ReactNode }) {
  return <p role="status" className="py-10 text-lg text-muted">{children}</p>;
}
