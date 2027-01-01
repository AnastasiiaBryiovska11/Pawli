import { Link } from "react-router-dom";
import type { Animal } from "../../types";

/** Хто віддає тварину: притулок або звичайна людина. Ім'я веде на сторінку власника. */
export function AnimalOwner({ owner, linkClassName }: { owner: Animal["owner"]; linkClassName: string }) {
  const isShelter = owner.role === "shelter";

  return (
    <>
      {isShelter ? "Притулок" : "Віддає"}:{" "}
      <Link to={isShelter ? `/shelters/${owner.id}` : `/users/${owner.id}`} className={linkClassName}>{owner.name}</Link>
    </>
  );
}
