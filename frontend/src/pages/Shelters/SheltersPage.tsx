import { Link } from "react-router-dom";
import { Message } from "../../components/Message/Message";
import { useApi } from "../../hooks/useApi";
import type { Shelter } from "../../types";
import "./ShelterPages.css";

export function SheltersPage() {
  const { data: shelters, error } = useApi<Shelter[]>("/shelters");

  return (
    <>
      <h1>Притулки</h1>
      {error && <Message>{error}</Message>}
      {!shelters && !error && <Message>Завантажуємо притулки…</Message>}
      <ul className="shelters">
        {shelters?.map((shelter) => (
          <li key={shelter.id} className="shelters-item">
            <div>
              <h2>
                <Link to={`/shelters/${shelter.id}`}>{shelter.name}</Link>
              </h2>
              <p className="shelters-city">{shelter.city}</p>
            </div>
            <p>{shelter.description}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
