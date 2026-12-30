import { useParams } from "react-router-dom";
import { AnimalGrid } from "../../components/AnimalGrid/AnimalGrid";
import { Message } from "../../components/Message/Message";
import { useApi } from "../../hooks/useApi";
import type { Shelter } from "../../types";
import "./ShelterPages.css";

export function ShelterPage() {
  const { id } = useParams();
  const { data: shelter, error } = useApi<Shelter>(`/shelters/${id}`);

  if (error) return <Message>{error}</Message>;
  if (!shelter) return <Message>Завантажуємо притулок…</Message>;

  return (
    <>
      <h1>{shelter.name}</h1>
      <p className="shelter-description">{shelter.description}</p>
      <address className="shelter-contacts">
        <span>{shelter.city}, {shelter.address}</span>
        <a href={`tel:${shelter.phone.replaceAll(" ", "")}`}>{shelter.phone}</a>
        {shelter.email && (
          <a href={`mailto:${shelter.email}`}>{shelter.email}</a>
        )}
      </address>
      <h2 className="shelter-animals-title">Тварини притулку</h2>
      <AnimalGrid query={`shelter=${shelter.id}`} />
    </>
  );
}
