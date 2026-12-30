import { Link, useParams } from "react-router-dom";
import { AnimalOwner } from "../components/AnimalOwner";
import { AnimalPhoto } from "../components/AnimalPhoto";
import { MatchCard } from "../components/MatchCard";
import { Message } from "../components/Message";
import { useApi } from "../hooks/useApi";
import { useAuth } from "../hooks/useAuth";
import { formatAge, formatSex, formatSize } from "../lib/format";
import type { Animal } from "../types";

const yesNo = (value: boolean | null) =>
  value === null ? "Не вказано" : value ? "Так" : "Ні";

export function AnimalPage() {
  const { id } = useParams();
  const { account } = useAuth();
  const { data: animal, error } = useApi<Animal>(`/animals/${id}`);

  if (error) return <Message>{error}</Message>;
  if (!animal) return <Message>Завантажуємо профіль…</Message>;

  // Притулку і власнику цієї тварини збіг не потрібен
  const showMatch = !account || (account.role === "user" && account.id !== animal.owner.id);

  const facts = [
    ["Тип", animal.species.name],
    ["Порода", animal.breed ?? "Без породи"],
    ["Стать", formatSex(animal.sex)],
    ["Вік", formatAge(animal.birth_date)],
    ["Колір", animal.color ?? "Не вказано"],
    ["Розмір", formatSize(animal.size)],
    ["Щеплення", yesNo(animal.vaccinated)],
    ["Стерилізація", yesNo(animal.sterilized)],
    ["Особливий догляд", animal.has_special_needs ? "Потрібен" : "Не потрібен"],
    ["Ладнає з дітьми", yesNo(animal.good_with_children)],
    ["Ладнає з тваринами", yesNo(animal.good_with_pets)],
  ];

  return (
    <article className="grid gap-10 md:grid-cols-2">
      <AnimalPhoto animal={animal} className="aspect-square w-full rounded-3xl" />
      <div>
        <h1>{animal.name}</h1>
        <p className="mt-4 text-lg">{animal.description}</p>
        <dl className="mt-6 divide-y divide-line border-y border-line">
          {facts.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[9rem_1fr] gap-4 py-2.5">
              <dt className="text-muted">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6">
          <AnimalOwner owner={animal.owner} linkClassName="font-medium text-leash hover:underline" />
          {animal.owner.city && `, ${animal.owner.city}`}
        </p>
        {/* Етап 5: тут буде форма заявки на знайомство */}
        {!account && <Link to="/login" className="button mt-6">Увійти, щоб подати заявку</Link>}
        {showMatch && <div className="mt-10"><MatchCard match={animal.match} /></div>}
      </div>
    </article>
  );
}
