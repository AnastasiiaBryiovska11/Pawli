import { useParams } from "react-router-dom";
import { AccountHeader } from "../../components/AccountHeader/AccountHeader";
import { AccountPhoto } from "../../components/AccountPhoto/AccountPhoto";
import { AnimalGrid } from "../../components/AnimalGrid/AnimalGrid";
import { Message } from "../../components/Message/Message";
import { useApi } from "../../hooks/useApi";
import type { PublicUser } from "../../types";

/** Сторінка людини, яка віддає тварин: ім'я, місто, фото і її тварини. */
export function UserPage() {
  const { id } = useParams();
  const { data: user, error } = useApi<PublicUser>(`/users/${id}`);

  if (!user) {
    return <div className="container-page page-content"><Message>{error ?? "Завантажуємо сторінку…"}</Message></div>;
  }

  return (
    <>
      <AccountHeader title={user.name} photo={<AccountPhoto url={user.avatar_url} large />}>
        {user.city && <p className="account-info">{user.city}</p>}
      </AccountHeader>
      <div className="container-page page-content">
        <h2 className="section-title animal-grid-title">Шукають дім</h2>
        {/* Параметр shelter - це id власника, тому він підходить і для людини */}
        <AnimalGrid query={`shelter=${user.id}`} emptyText="Зараз тут немає тварин, які шукають дім." />
      </div>
    </>
  );
}
