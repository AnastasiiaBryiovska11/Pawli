import { Link } from "react-router-dom";
import { useApi } from "../hooks/useApi";
import type { Animal, Shelter } from "../types";
import { EarCard } from "./EarCard";

/** Картка «Хто віддає» на сторінці тварини. */
export function OwnerCard({ owner }: { owner: Animal["owner"] }) {
  const isShelter = owner.role === "shelter";

  return (
    <EarCard className="text-sand">
      <p className="font-extrabold">Хто віддає</p>
      <h2 className="mt-1 text-3xl break-words sm:text-3xl">{isShelter ? `Притулок «${owner.name}»` : owner.name}</h2>
      {isShelter ? <ShelterContacts owner={owner} /> : owner.city && <p className="mt-2">{owner.city}</p>}
    </EarCard>
  );
}

/** Адреси й телефону разом із твариною немає, тому беремо їх окремим запитом. */
function ShelterContacts({ owner }: { owner: Animal["owner"] }) {
  const { data: shelter } = useApi<Shelter>(`/shelters/${owner.id}`);

  return (
    <>
      {/* Поки контакти завантажуються, видно хоча б місто */}
      <p className="mt-2">{shelter ? `${shelter.city}, ${shelter.address}` : owner.city}</p>
      {shelter && (
        <p className="mt-1">
          Телефон: <a href={`tel:${shelter.phone.replaceAll(" ", "")}`} className="hover:underline">{shelter.phone}</a>
        </p>
      )}
      <Link to={`/shelters/${owner.id}`} className="text-link mt-2 inline-block">Перейти на сторінку притулку</Link>
    </>
  );
}
