import { useParams } from "react-router-dom";
import { AnimalGrid } from "../components/AnimalGrid";
import { Message } from "../components/Message";
import { useApi } from "../hooks/useApi";
import type { Shelter } from "../types";

export function ShelterPage() {
  const { id } = useParams();
  const { data: shelter, error } = useApi<Shelter>(`/shelters/${id}`);

  if (error) return <Message>{error}</Message>;
  if (!shelter) return <Message>Завантажуємо притулок…</Message>;

  return (
    <>
      <h1>{shelter.name}</h1>
      <p className="mt-4 max-w-2xl text-lg">{shelter.description}</p>
      <address className="mt-6 flex flex-wrap gap-x-8 gap-y-2 rounded-2xl bg-mist p-5 not-italic">
        <span>{shelter.city}, {shelter.address}</span>
        <a href={`tel:${shelter.phone.replaceAll(" ", "")}`} className="text-leash hover:underline">{shelter.phone}</a>
        {shelter.email && (
          <a href={`mailto:${shelter.email}`} className="text-leash hover:underline">{shelter.email}</a>
        )}
      </address>
      <h2 className="mt-12 mb-6">Тварини притулку</h2>
      <AnimalGrid query={`shelter=${shelter.id}`} />
    </>
  );
}
