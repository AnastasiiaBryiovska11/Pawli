import { HeadShape } from "../HeadShape/HeadShape";
import "./MatchBadge.css";

interface Props {
  percent: number;
  /** Великий відсоток для сторінки тварини. Без цього маленький, для картки. */
  large?: boolean;
}

/** Відсоток збігу в силуеті кота. Лежить у кутку фото, тому батьківський блок має бути relative. */
export function MatchBadge({ percent, large = false }: Props) {
  return (
    <HeadShape head="cat" className={large ? "match-badge match-badge-large" : "match-badge"}>
      <span className="match-badge-percent">{percent}%</span>
      <span className="match-badge-text">{large ? "збіг із тобою" : "збіг"}</span>
    </HeadShape>
  );
}
