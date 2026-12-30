import { HeadShape } from "./HeadShape";

interface Props {
  percent: number;
  /** Великий відсоток для сторінки тварини. Без цього маленький, для картки. */
  large?: boolean;
}

/** Відсоток збігу в силуеті кота. Лежить у кутку фото, тому батьківський блок має бути relative. */
export function MatchBadge({ percent, large = false }: Props) {
  const size = large ? "-right-2 -bottom-2 h-36 w-35 pt-8 sm:-right-9 sm:h-49 sm:w-48 sm:pt-11" : "right-0 bottom-0 h-25 w-23 pt-5";

  return (
    <HeadShape head="cat" className={`absolute grid place-content-center bg-brown text-center text-white ${size}`}>
      <span className={`leading-none font-black ${large ? "text-4xl sm:text-[52px]" : "text-[22px]"}`}>{percent}%</span>
      <span className={`leading-tight font-extrabold ${large ? "text-sm sm:text-[17px]" : "text-sm"}`}>
        {large ? "збіг із тобою" : "збіг"}
      </span>
    </HeadShape>
  );
}
