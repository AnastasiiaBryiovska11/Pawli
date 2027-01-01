import type { ReactNode } from "react";
import "./EarCard.css";

function Ear({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 98 112"
      aria-hidden="true"
      className={`ear-card-ear ${className}`}
    >
      <path d="M0 112C0 68 8 28 16 12C22 0 36 -1 46 8L98 54V112Z" />
    </svg>
  );
}

interface Props {
  color?: "white" | "sand" | "beige" | "brown";
  /** Кругле фото замість правого вушка */
  photo?: ReactNode;
  children: ReactNode;
}

/** Картка з котячими вушками. Розтягується під будь-який вміст. */
export function EarCard({ color = "white", photo, children }: Props) {
  return (
    <div className="ear-card">
      <div className={`ear-card-shape ear-card-${color}`}>
        <div className="ear-card-top">
          <Ear />
          <div className="ear-card-forehead" />
          <Ear className={photo ? "ear-card-ear-right ear-card-ear-cut" : "ear-card-ear-right"} />
        </div>
        <div className="ear-card-body" />
      </div>
      {photo && <div className="ear-card-photo">{photo}</div>}
      <div className="ear-card-content">{children}</div>
    </div>
  );
}
