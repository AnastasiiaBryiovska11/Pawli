import { Navigate } from "react-router-dom";
import { Message } from "../components/Message";
import { OwnAnimals } from "../components/OwnAnimals";
import { useAccount } from "../components/RequireAccount";
import { ShelterHeader } from "../components/ShelterHeader";
import { useApi } from "../hooks/useApi";
import type { Animal } from "../types";

/** Вкладка «Тварини» в кабінеті притулку. */
export function AccountAnimalsPage() {
  const { role } = useAccount();
  const { data, error } = useApi<Animal[]>("/account/animals");

  // У людини вкладок немає, її тварини показані в самому кабінеті
  if (role !== "shelter") return <Navigate to="/account" replace />;

  return (
    <>
      <ShelterHeader />
      <div className="container-page pt-4 pb-12">
        {data ? <OwnAnimals title="Наші тварини" animals={data} /> : <Message>{error ?? "Завантажуємо тварин…"}</Message>}
      </div>
    </>
  );
}
