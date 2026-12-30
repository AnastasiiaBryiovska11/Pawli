import { HeadShape } from "./HeadShape";

/** Відсоток збігу в силуеті кота. Лежить у кутку фото, тому батьківський блок має бути relative. */
export function MatchBadge({ percent }: { percent: number }) {
  return (
    <HeadShape
      head="cat"
      className="absolute right-0 bottom-0 grid h-25 w-23 place-content-center bg-brown pt-5 text-center text-white"
    >
      <span className="text-[22px] leading-none font-black">{percent}%</span>
      <span className="text-sm leading-tight font-extrabold">збіг</span>
    </HeadShape>
  );
}
