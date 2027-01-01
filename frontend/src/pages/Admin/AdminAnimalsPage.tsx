import { useState } from "react";
import { AdminHeader } from "../../components/AdminHeader/AdminHeader";
import { AdminTools } from "../../components/AdminTools/AdminTools";
import { AnimalPhoto } from "../../components/AnimalPhoto/AnimalPhoto";
import { Message } from "../../components/Message/Message";
import { AnimalBadge } from "../../components/StatusBadge/StatusBadge";
import { useAdminList } from "../../hooks/useAdminList";
import { formatAge, formatDay, formatSpecies } from "../../lib/format";
import type { AdminAnimal, AnimalStatus } from "../../types";
import "./AdminPages.css";

const filters: { status: AnimalStatus | null; label: string }[] = [
  { status: null, label: "Усі" },
  { status: "available", label: "Шукають дім" },
  { status: "reserved", label: "Знайомство" },
  { status: "adopted", label: "Усиновлено" },
  { status: "hidden", label: "Приховані" },
];

// Скільки тварин показуємо одразу і скільки додає кнопка «Показати ще»
const PAGE_SIZE = 20;

/** Вкладка «Тварини»: адмін ховає фейкові або помилкові анкети. */
export function AdminAnimalsPage() {
  const { items, error, message, sending, change } = useAdminList<AdminAnimal>("/admin/animals");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<AnimalStatus | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);

  // Список уже завантажено, тому шукаємо в ньому без нового запиту до сервера
  const text = search.trim().toLowerCase();
  const found = items?.filter(
    ({ name, owner, status }) =>
      (filter === null || status === filter) && `${name} ${owner.name}`.toLowerCase().includes(text),
  );

  return (
    <>
      <AdminHeader />
      <div className="container-page page-content">
        <AdminTools
          title="Усі тварини"
          placeholder="Ім'я або власник"
          search={search}
          onSearch={setSearch}
          filters={filters}
          filter={filter}
          onFilter={setFilter}
        />
        <p role="status">{message && <span className="admin-error">{message}</span>}</p>
        {!found && <Message>{error ?? "Завантажуємо тварин…"}</Message>}
        {found?.length === 0 && <Message>Таких тварин немає.</Message>}
        <ul>
          {found?.slice(0, limit).map((animal) => {
            const { id, name, species, sex, birth_date, owner, created_at, status } = animal;
            const isHidden = status === "hidden";
            return (
              <li key={id} className="sand-line admin-row admin-animal">
                <AnimalPhoto animal={animal} className="admin-row-photo" />
                <div className="admin-row-text">
                  <h3 className="admin-row-name">{name}</h3>
                  <p>{formatSpecies(species.name, sex)}, {formatAge(birth_date)}</p>
                </div>
                <div className="admin-row-text">
                  <p>{owner.role === "shelter" ? `Притулок «${owner.name}»` : `Людина: ${owner.name}`}</p>
                  <p>{owner.city}</p>
                </div>
                <p>{formatDay(created_at)}</p>
                <p><AnimalBadge status={status} /></p>
                <div className="admin-row-buttons">
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => change(id, { hidden: !isHidden })}
                    className={isHidden ? "button" : "pill"}
                  >
                    {isHidden ? "Показати" : "Приховати"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        {found && found.length > limit && (
          <p className="admin-more">
            <button type="button" onClick={() => setLimit(limit + PAGE_SIZE)} className="button-light">Показати ще</button>
          </p>
        )}
      </div>
    </>
  );
}
