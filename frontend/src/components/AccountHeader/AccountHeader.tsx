import type { ReactNode } from "react";
import { Wave } from "../Wave/Wave";
import "./AccountHeader.css";

interface Props {
  title: string;
  /** Фото праворуч */
  photo?: ReactNode;
  children?: ReactNode;
}

/** Пісочна смуга з хвилями вгорі кабінету, сторінки притулку й людини. */
export function AccountHeader({ title, photo, children }: Props) {
  return (
    <section>
      <Wave className="wave-sand" />
      <div className="sand-background">
        {/* На широкому екрані фото трохи заходить на хвилі, як у макеті */}
        <div className="container-page account-header">
          <div className="account-header-text">
            <h1 className="account-header-title">{title}</h1>
            {children}
          </div>
          {photo && <div className="account-header-photo">{photo}</div>}
        </div>
      </div>
      <Wave className="wave-sand-white" />
    </section>
  );
}
