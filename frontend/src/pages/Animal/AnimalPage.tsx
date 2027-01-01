import { Link, useParams } from "react-router-dom";
import { AnimalPhoto } from "../../components/AnimalPhoto/AnimalPhoto";
import { EarCard } from "../../components/EarCard/EarCard";
import { MatchBadge } from "../../components/MatchBadge/MatchBadge";
import { Message } from "../../components/Message/Message";
import { OwnerCard } from "../../components/OwnerCard/OwnerCard";
import { Wave } from "../../components/Wave/Wave";
import { useApi } from "../../hooks/useApi";
import { useAuth } from "../../hooks/useAuth";
import { formatAge, formatSex, formatSize } from "../../lib/format";
import type { Animal, Application } from "../../types";
import "./AnimalPage.css";

const yesNo = (value: boolean | null) =>
  value === null ? "Не вказано" : value ? "Так" : "Ні";

export function AnimalPage() {
  const { id } = useParams();
  const { data: animal, error } = useApi<Animal>(`/animals/${id}`);

  if (!animal) return <div className="container-page"><Message>{error ?? "Завантажуємо профіль…"}</Message></div>;

  // Перше фото головне, воно вже стоїть угорі
  const otherPhotos = animal.photos.slice(1);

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
      <Wave className="wave-sand" />
      <div className="sand-background">
        <div className="container-page">
          <Link to="/animals" className="text-link">До каталогу</Link>
          <div className="animal-top">
            {/* На широкому екрані фото заходить на нижню хвилю, як у макеті. relative тримає його поверх хвилі */}
            <div className="animal-top-photo">
              <AnimalPhoto animal={animal} className="photo-circle" />
              <MatchBadge animal={animal} large />
            </div>
            <div className="animal-top-text">
              {/* Довге ім'я пишемо меншим, інакше воно розірветься посеред слова */}
              <h1 className={animal.name.length > 8 ? "animal-name" : "animal-name animal-name-short"}>{animal.name}</h1>
              {animal.match?.not_for_children && <p className="animal-warning">Не підходить для дітей</p>}
              <p className="large-text animal-description">{animal.description}</p>
              <ApplyButton animal={animal} />
            </div>
          </div>
        </div>
      </div>
      <Wave className="wave-sand-white" />

      {otherPhotos.length > 0 && (
        <section className="container-page animal-photos" aria-label="Інші фото">
          {otherPhotos.map((photo, index) => (
            <img key={photo.id} src={photo.url} alt={`${animal.name}, фото ${index + 2}`} className="animal-photos-item" />
          ))}
        </section>
      )}

      <div className="container-page animal-details">
        <section>
          <h2>Про тварину</h2>
          <dl className="facts">
            {facts.map(([label, value]) => (
              <div key={label} className="sand-line fact">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="animal-owner">
          <OwnerCard owner={animal.owner} />
          {/* Власник міг не писати умов, тоді картки немає */}
          {animal.transfer_terms && (
            <EarCard color="beige">
              <h2 className="card-title">Умови передачі</h2>
              <p className="animal-terms">{animal.transfer_terms}</p>
            </EarCard>
          )}
        </div>
      </div>
    </article>
  );
}

const applyText = "Подати запит на усиновлення";
const applyClass = "button button-large apply-button";
const closed = <p className="apply-closed">Зараз запити не приймають</p>;

/** Кнопка запиту. Притулку і власнику цієї тварини вона не потрібна. */
function ApplyButton({ animal }: { animal: Animal }) {
  const { account, loading } = useAuth();

  if (loading) return null;
  if (account?.role === "user" && account.id !== animal.owner.id) return <UserApply animal={animal} />;
  if (animal.status !== "available") return closed;
  // Запит надсилають лише після входу
  return account ? null : <Link to="/login" className={applyClass}>{applyText}</Link>;
}

/** Для людини, яка ввійшла: кнопка або нагадування, що запит уже надіслано. */
function UserApply({ animal }: { animal: Animal }) {
  const { data, loading } = useApi<Application[]>("/account/applications");

  if (loading) return null;
  // 6 відхилено, 7 скасовано: після них запит можна подати ще раз
  const sent = data?.some((a) => a.animal.id === animal.id && a.status.id !== 6 && a.status.id !== 7);
  if (sent) {
    return (
      <>
        <p className="apply-closed">Твій запит уже надіслано</p>
        <Link to="/account" className="text-link apply-link">Подивитися в кабінеті</Link>
      </>
    );
  }
  if (animal.status !== "available") return closed;
  return <Link to={`/animals/${animal.id}/apply`} className={applyClass}>{applyText}</Link>;
}
