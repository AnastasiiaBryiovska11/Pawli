import type { ReactNode } from "react";
import { EarCard } from "./EarCard";
import { Wave } from "./Wave";

interface Props {
  title: string;
  /** Хто визирає з-за картки */
  animal: "cat" | "dog";
  /** Ширина картки класом Tailwind */
  width: string;
  children: ReactNode;
}

/** Пісочне тло, тварина і картка з вушками: спільне для входу, реєстрації і «Змінити дані». */
export function AuthCard({ title, animal, width, children }: Props) {
  return (
    <>
      <Wave className="text-sand" />
      <div className="bg-sand px-4 pt-7 pb-16">
        <div className={`mx-auto ${width}`}>
          {/* Від'ємний відступ ховає низ малюнка за карткою */}
          <img src={`/animals/${animal}.svg`} alt="" className="mx-auto -mb-22 size-47" />
          <EarCard>
            <h1 className="sm:text-[44px]">{title}</h1>
            {children}
          </EarCard>
        </div>
      </div>
    </>
  );
}
