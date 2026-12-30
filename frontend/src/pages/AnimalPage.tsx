import { Link, useParams } from "react-router-dom";
import { AnimalPhoto } from "../components/AnimalPhoto";
import { MatchBadge } from "../components/MatchBadge";
import { Message } from "../components/Message";
import { OwnerCard } from "../components/OwnerCard";
import { Wave } from "../components/Wave";
import { useApi } from "../hooks/useApi";
import { useAuth } from "../hooks/useAuth";
import { formatAge, formatSex, formatSize } from "../lib/format";
import type { Animal } from "../types";

const yesNo = (value: boolean | null) =>
  value === null ? "Не вказано" : value ? "Так" : "Ні";

export function AnimalPage() {
  const { id } = useParams();
  const { data: animal, error } = useApi<Animal>(`/animals/${id}`);

  if (!animal) return <div className="container-page"><Message>{error ?? "Завантажуємо профіль…"}</Message></div>;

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
    ["Ладнає з тваринами", yesNo(animal.good_with_pets)],
    ["Ладнає з дітьми", yesNo(animal.good_with_children)],
  ];

  return (
    <article>
      <Wave className="text-sand" />
      <div className="bg-sand">
        <div className="container-page">
          <Link to="/animals" className="text-link">До каталогу</Link>
          <div className="mt-5 grid items-center gap-10 lg:grid-cols-[500px_1fr] lg:gap-22">
            {/* На широкому екрані фото заходить на нижню хвилю, як у макеті. relative тримає його поверх хвилі */}
            <div className="relative mx-auto w-full max-w-[500px] lg:-mb-25">
              <AnimalPhoto animal={animal} className="aspect-square w-full rounded-full" />
              {animal.match && <MatchBadge percent={animal.match.percent} large />}
            </div>
            <div className="min-w-0">
              {/* Довге ім'я пишемо меншим, інакше воно розірветься посеред слова */}
              <h1 className={`break-words ${animal.name.length > 8 ? "" : "sm:text-7xl xl:text-[102px]"}`}>{animal.name}</h1>
              {animal.match?.not_for_children && <p className="mt-4 text-xl font-black">Не підходить для дітей</p>}
              <p className="mt-5 max-w-lg text-xl sm:text-[22px]/[1.5]">{animal.description}</p>
              <ApplyButton animal={animal} />
            </div>
          </div>
        </div>
      </div>
      <Wave className="bg-sand text-white" />

      <div className="container-page grid items-start gap-12 pt-12 pb-10 lg:grid-cols-[520px_1fr] lg:gap-23">
        <section>
          <h2>Про тварину</h2>
          <dl className="mt-4">
            {facts.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[9rem_1fr] gap-4 border-t-2 border-sand py-3.5 font-extrabold sm:grid-cols-[204px_1fr]">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="lg:mt-19"><OwnerCard owner={animal.owner} /></div>
      </div>
    </article>
  );
}

/** Кнопка запиту. Притулку і власнику цієї тварини вона не потрібна. */
function ApplyButton({ animal }: { animal: Animal }) {
  const { account, loading } = useAuth();
  const text = "Подати запит на усиновлення";
  const className = "button mt-7 px-9 py-4 text-center text-xl sm:py-5 sm:text-[22px]";

  if (animal.status !== "available") return <p className="mt-7 text-xl font-black">Зараз запити не приймають</p>;
  if (loading) return null;
  // Запит надсилають лише після входу
  if (!account) return <Link to="/login" className={className}>{text}</Link>;
  if (account.role !== "user" || account.id === animal.owner.id) return null;
  // Етап 5: тут буде подання запиту. Поки його немає, кнопка неактивна
  return (
    <>
      <button type="button" disabled className={`${className} disabled:pointer-events-none disabled:opacity-60`}>{text}</button>
      <p className="mt-3 text-base">Подання запитів ще готуємо</p>
    </>
  );
}
