import { useState } from "react";
import { Link } from "react-router-dom";
import { formatSpeciesList } from "../../lib/format";
import type { ShelterListItem } from "../../types";
import { EarCard } from "../EarCard/EarCard";
import { PhotoIcon } from "../PhotoIcon/PhotoIcon";
import "./ShelterCard.css";

/** Картка притулку: одне вушко, фото, місто і кого він віддає. */
export function ShelterCard({ shelter }: { shelter: ShelterListItem }) {
  return (
    <EarCard photo={<ShelterPhoto url={shelter.avatar_url} />}>
      <h3 className="card-title shelter-card-name">{shelter.name}</h3>
      <p className="shelter-card-city">{shelter.city}</p>
      <p className="shelter-card-species">{formatSpeciesList(shelter.species)}</p>
      <Link to={`/shelters/${shelter.id}`} className="text-link shelter-card-link">
        Переглянути притулок
      </Link>
    </EarCard>
  );
}

/** Фото притулку для картки і списку адміна: своє або фото з Google. Якщо його немає або воно не завантажилося, показує значок картинки. */
export function ShelterPhoto({ url }: { url: string | null }) {
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return <div className="shelter-card-photo-empty"><PhotoIcon /></div>;
  }
  return (
    <img
      // Google дає фото 96 пікселів (=s96-c), просимо більше, щоб не було розмитим
      src={url.replace(/=s\d+-c$/, "=s256-c")}
      alt=""
      // Без цього Google інколи відмовляється віддати фото іншому сайту
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="shelter-card-photo"
    />
  );
}
