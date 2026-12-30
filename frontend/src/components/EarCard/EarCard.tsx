import type { ReactNode } from "react";
import "./EarCard.css";

function Ear({ flipped = false }: { flipped?: boolean }) {
  return (
    <svg
      viewBox="0 0 98 112"
      aria-hidden="true"
      className={flipped ? "ear-card-ear ear-card-ear-right" : "ear-card-ear"}
    >
      <path d="M0 112C0 68 8 28 16 12C22 0 36 -1 46 8L98 54V112Z" />
    </svg>
  );
}

interface Props {
  color?: "white" | "sand" | "beige" | "brown";
  children: ReactNode;
}

/** Картка з котячими вушками. Розтягується під будь-який вміст. */
export function EarCard({ color = "white", children }: Props) {
  return (
    <div className="ear-card">
      <div className={`ear-card-shape ear-card-${color}`}>
        <div className="ear-card-top">
          <Ear />
          <div className="ear-card-forehead" />
          <Ear flipped />
        </div>
        <div className="ear-card-body" />
      </div>
      <div className="ear-card-content">{children}</div>
    </div>
  );
}
