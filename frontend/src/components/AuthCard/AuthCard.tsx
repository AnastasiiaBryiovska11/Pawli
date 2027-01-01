import type { ReactNode } from "react";
import { EarCard } from "../EarCard/EarCard";
import { Wave } from "../Wave/Wave";
import "./AuthCard.css";

interface Props {
  title: string;
  /** Хто визирає з-за картки: назва малюнка в public/animals, така сама, як код типу тварини */
  animal: string;
  /** Ширина картки, самі розміри в AuthCard.css */
  width: "small" | "medium" | "large" | "wide";
  children: ReactNode;
}

/** Пісочне тло, тварина і картка з вушками: спільне для входу, реєстрації і форм кабінету. */
export function AuthCard({ title, animal, width, children }: Props) {
  return (
    <>
      <Wave className="wave-sand" />
      <div className="sand-background auth-page">
        <div className={`auth-card auth-card-${width}`}>
          {/* Від'ємний відступ ховає низ малюнка за карткою */}
          <img src={`/animals/${animal}.svg`} alt="" className="auth-card-animal" />
          <EarCard>
            <h1 className="section-title">{title}</h1>
            {children}
          </EarCard>
        </div>
      </div>
    </>
  );
}
