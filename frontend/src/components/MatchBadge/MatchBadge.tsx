import { useAuth } from "../../hooks/useAuth";
import type { Animal } from "../../types";
import { HeadShape } from "../HeadShape/HeadShape";
import "./MatchBadge.css";

interface Props {
  animal: Animal;
  /** Великий котик для сторінки тварини. Без цього маленький, для картки. */
  large?: boolean;
}

/** Силует кота з відсотком збігу, а на своїй тварині з написом «Моя». Лежить у кутку фото, тому батьківський блок має бути relative. */
export function MatchBadge({ animal, large = false }: Props) {
  const { account } = useAuth();
  const isMine = animal.owner.id === account?.id;

  // Тварина чужа, а підбір людина не проходила: показувати нічого
  if (!isMine && !animal.match) return null;

  return (
    <HeadShape head="cat" className={large ? "match-badge match-badge-large" : "match-badge"}>
      <span className="match-badge-percent">{isMine ? "Моя" : `${animal.match?.percent}%`}</span>
      {!isMine && <span className="match-badge-text">{large ? "збіг із тобою" : "збіг"}</span>}
    </HeadShape>
  );
}
