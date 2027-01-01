import { useState } from "react";
import { AdminHeader } from "../../components/AdminHeader/AdminHeader";
import { AdminTools } from "../../components/AdminTools/AdminTools";
import { Message } from "../../components/Message/Message";
import { ShelterPhoto } from "../../components/ShelterCard/ShelterCard";
import { ShelterBadge } from "../../components/StatusBadge/StatusBadge";
import { useAdminList } from "../../hooks/useAdminList";
import { formatAnimalCount, formatDay } from "../../lib/format";
import type { AdminShelter, ShelterStatus } from "../../types";
import "./AdminPages.css";

const filters: { status: ShelterStatus | null; label: string }[] = [
  { status: null, label: "Усі" },
  { status: "pending", label: "Чекають" },
  { status: "approved", label: "Затверджені" },
  { status: "rejected", label: "Заблоковані" },
];

/** Вкладка «Притулки»: адмін затверджує нові притулки й блокує підозрілі. */
export function AdminSheltersPage() {
  const { items, error, message, sending, change } = useAdminList<AdminShelter>("/admin/shelters");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ShelterStatus | null>(null);

  // Список уже завантажено, тому шукаємо в ньому без нового запиту до сервера
  const text = search.trim().toLowerCase();
  const shown = items?.filter(
    ({ name, city, status }) =>
      (filter === null || status === filter) && `${name} ${city}`.toLowerCase().includes(text),
  );

  const approve = (id: string) => change(id, { status: "approved" });
  const reject = (id: string) => change(id, { status: "rejected" });

  return (
    <>
      <AdminHeader />
      <div className="container-page page-content">
        <AdminTools
          title="Усі притулки"
          placeholder="Назва або місто"
          search={search}
          onSearch={setSearch}
          filters={filters}
          filter={filter}
          onFilter={setFilter}
        />
        <p role="status">{message && <span className="admin-error">{message}</span>}</p>
        {!shown && <Message>{error ?? "Завантажуємо притулки…"}</Message>}
        {shown?.length === 0 && <Message>Таких притулків немає.</Message>}
        <ul>
          {shown?.map(({ id, name, city, address, phone, email, avatar_url, status, created_at, animals_count }) => (
            <li key={id} className="sand-line admin-row admin-shelter">
              <div className="admin-row-photo admin-shelter-photo"><ShelterPhoto url={avatar_url} /></div>
              <div className="admin-row-text">
                <h3 className="admin-row-name">{name}</h3>
                <p>{city}, {address}</p>
              </div>
              <div className="admin-row-text">
                <p>{phone}</p>
                <p>{email}</p>
              </div>
              {/* Для нового притулку важливо, коли він зареєструвався, для решти - скільки в них тварин */}
              <p>{status === "pending" ? formatDay(created_at) : formatAnimalCount(animals_count)}</p>
              <p><ShelterBadge status={status} /></p>
              <div className="admin-row-buttons">
                {status === "pending" && (
                  <>
                    <button type="button" disabled={sending} onClick={() => approve(id)} className="button admin-button-small">
                      Затвердити
                    </button>
                    <button type="button" disabled={sending} onClick={() => reject(id)} className="pill admin-button-small">
                      Відхилити
                    </button>
                  </>
                )}
                {status === "approved" && (
                  <button type="button" disabled={sending} onClick={() => reject(id)} className="pill">Заблокувати</button>
                )}
                {status === "rejected" && (
                  <button type="button" disabled={sending} onClick={() => approve(id)} className="button">Розблокувати</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
