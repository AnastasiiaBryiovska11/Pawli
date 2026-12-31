import { Link } from "react-router-dom";
import type { Animal } from "../../types";

/** Хто віддає тварину: притулок із посиланням на його сторінку або звичайна людина. */
export function AnimalOwner({ owner, linkClassName }: { owner: Animal["owner"]; linkClassName: string }) {
  if (owner.role !== "shelter") return <>Віддає: {owner.name}</>;
  return (
    <>
      Притулок:{" "}
      <Link to={`/shelters/${owner.id}`} className={linkClassName}>{owner.name}</Link>
    </>
  );
}
