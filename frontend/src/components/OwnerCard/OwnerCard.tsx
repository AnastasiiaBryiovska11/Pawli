import { Link } from "react-router-dom";
import { useApi } from "../../hooks/useApi";
import type { Animal, Shelter } from "../../types";
import { EarCard } from "../EarCard/EarCard";
import "./OwnerCard.css";

/** Картка «Хто віддає» на сторінці тварини. */
export function OwnerCard({ owner }: { owner: Animal["owner"] }) {
  const isShelter = owner.role === "shelter";

  return (
    <EarCard color="sand">
      <p className="owner-card-label">Хто віддає</p>
      <h2 className="card-title owner-card-name">{isShelter ? `Притулок «${owner.name}»` : owner.name}</h2>
      {isShelter ? <ShelterContacts owner={owner} /> : <UserInfo owner={owner} />}
    </EarCard>
  );
}

/** Звичайна людина: лише місто. Телефону не показуємо, бо сторінку бачать усі. */
function UserInfo({ owner }: { owner: Animal["owner"] }) {
  return (
    <>
      {owner.city && <p className="owner-card-address">{owner.city}</p>}
      <Link to={`/users/${owner.id}`} className="text-link owner-card-link">Інші тварини цієї людини</Link>
    </>
  );
}

/** Адреси й телефону разом із твариною немає, тому беремо їх окремим запитом. */
function ShelterContacts({ owner }: { owner: Animal["owner"] }) {
  const { data: shelter } = useApi<Shelter>(`/shelters/${owner.id}`);

  return (
    <>
      {/* Поки контакти завантажуються, видно хоча б місто */}
      <p className="owner-card-address">{shelter ? `${shelter.city}, ${shelter.address}` : owner.city}</p>
      {shelter && (
        <p className="owner-card-phone">
          Телефон: <a href={`tel:${shelter.phone.replaceAll(" ", "")}`}>{shelter.phone}</a>
        </p>
      )}
      <Link to={`/shelters/${owner.id}`} className="text-link owner-card-link">Перейти на сторінку притулку</Link>
    </>
  );
}
