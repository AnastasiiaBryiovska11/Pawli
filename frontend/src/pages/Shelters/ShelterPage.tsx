import { useParams } from "react-router-dom";
import { AccountHeader } from "../../components/AccountHeader/AccountHeader";
import { AccountPhoto } from "../../components/AccountPhoto/AccountPhoto";
import { AnimalGrid } from "../../components/AnimalGrid/AnimalGrid";
import { Message } from "../../components/Message/Message";
import { useApi } from "../../hooks/useApi";
import type { Shelter } from "../../types";
import "./ShelterPages.css";

/** Сторінка притулку для всіх. Шапка така сама, як у кабінеті, але з контактами замість вкладок. */
export function ShelterPage() {
  const { id } = useParams();
  const { data: shelter, error } = useApi<Shelter>(`/shelters/${id}`);

  if (!shelter) {
    return <div className="container-page page-content"><Message>{error ?? "Завантажуємо притулок…"}</Message></div>;
  }

  return (
    <>
      <AccountHeader
        title={`Притулок «${shelter.name}»`}
        photo={shelter.avatar_url && <AccountPhoto url={shelter.avatar_url} large />}
      >
        <address className="account-info">
          <span>{shelter.city}, {shelter.address}</span>
          <a href={`tel:${shelter.phone.replaceAll(" ", "")}`}>{shelter.phone}</a>
          {shelter.email && <a href={`mailto:${shelter.email}`} className="account-email">{shelter.email}</a>}
        </address>
      </AccountHeader>
      <div className="container-page page-content">
        {shelter.description && <p className="large-text shelter-description">{shelter.description}</p>}
        <h2 className="section-title animal-grid-title">Наші тварини</h2>
        <AnimalGrid query={`shelter=${shelter.id}`} emptyText="Зараз тут немає тварин, які шукають дім." />
      </div>
    </>
  );
}
