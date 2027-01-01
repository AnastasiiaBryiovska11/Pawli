import { Link } from "react-router-dom";
import { AdminHeader } from "../../components/AdminHeader/AdminHeader";
import { EarCard } from "../../components/EarCard/EarCard";
import { type Head, HeadShape } from "../../components/HeadShape/HeadShape";
import { Message } from "../../components/Message/Message";
import { useApi } from "../../hooks/useApi";
import { formatAdopted, formatPendingShelters, pluralWord } from "../../lib/format";
import type { AdminStats } from "../../types";
import "./AdminPages.css";

/** Вкладка «Огляд»: скільки всього на сайті і чи є нові притулки. */
export function AdminPage() {
  const { data, error } = useApi<AdminStats>("/admin/stats");

  return (
    <>
      <AdminHeader />
      <div className="container-page page-content">
        {data ? <Overview stats={data} /> : <Message>{error ?? "Рахуємо…"}</Message>}
      </div>
    </>
  );
}

function Overview({ stats }: { stats: AdminStats }) {
  const { users, shelters, pending_shelters, animals, applications, adopted } = stats;
  const numbers: { value: number; label: string; head: Head }[] = [
    { value: users, label: pluralWord(users, "людина", "людини", "людей"), head: "cat" },
    { value: shelters, label: pluralWord(shelters, "притулок", "притулки", "притулків"), head: "dog" },
    { value: animals, label: pluralWord(animals, "тварина", "тварини", "тварин"), head: "rabbit" },
    { value: applications, label: pluralWord(applications, "запит", "запити", "запитів"), head: "bird" },
  ];

  return (
    <>
      {pending_shelters > 0 && (
        <p className="admin-pending">
          <span className="admin-pending-text">{formatPendingShelters(pending_shelters)}</span>
          <Link to="/admin/shelters" className="button">Переглянути</Link>
        </p>
      )}

      <h2 className="section-title">Pawli зараз</h2>
      <ul className="admin-numbers">
        {numbers.map(({ value, label, head }) => (
          <li key={head} className="admin-number">
            <HeadShape head={head} className={`admin-number-head admin-number-${head}`}>{value}</HeadShape>
            <p className="admin-number-label">{label}</p>
          </li>
        ))}
      </ul>

      <section className="admin-adopted">
        <EarCard color="brown">
          <div className="admin-adopted-content">
            <p className="admin-adopted-number">{adopted}</p>
            <div className="admin-adopted-text">
              <h2 className="admin-adopted-title">{formatAdopted(adopted)}</h2>
              <p className="admin-adopted-note">Це запити зі статусом «Усиновлено»</p>
            </div>
            <div className="admin-adopted-animals" aria-hidden="true">
              <img src="/animals/dog.svg" alt="" className="admin-adopted-dog" />
              <img src="/animals/cat.svg" alt="" className="admin-adopted-cat" />
            </div>
          </div>
        </EarCard>
      </section>
    </>
  );
}
