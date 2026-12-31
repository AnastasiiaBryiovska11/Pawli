import type { ReactNode } from "react";
import { Wave } from "./Wave";

interface Props {
  title: string;
  /** Фото праворуч, є лише в кабінеті людини */
  photo?: ReactNode;
  children: ReactNode;
}

/** Пісочна смуга з хвилями вгорі кабінету. */
export function AccountHeader({ title, photo, children }: Props) {
  return (
    <section>
      <Wave className="text-sand" />
      <div className="bg-sand">
        {/* На широкому екрані фото трохи заходить на хвилі, як у макеті */}
        <div className="container-page flex flex-wrap items-center justify-between gap-8 py-4">
          <div className="min-w-0">
            <h1 className="break-words sm:text-6xl">{title}</h1>
            {children}
          </div>
          {photo && <div className="lg:-my-10 lg:mr-20">{photo}</div>}
        </div>
      </div>
      <Wave className="bg-sand text-white" />
    </section>
  );
}
