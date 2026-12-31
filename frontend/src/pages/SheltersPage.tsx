import { Link } from "react-router-dom";
import { Message } from "../components/Message";
import { useApi } from "../hooks/useApi";
import type { Shelter } from "../types";

export function SheltersPage() {
  const { data: shelters, error } = useApi<Shelter[]>("/shelters");

  return (
    <>
      <h1>Притулки</h1>
      {error && <Message>{error}</Message>}
      {!shelters && !error && <Message>Завантажуємо притулки…</Message>}
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {shelters?.map((shelter) => (
          <li key={shelter.id} className="grid gap-2 py-6 sm:grid-cols-[1fr_2fr] sm:gap-8">
            <div>
              <h2>
                <Link to={`/shelters/${shelter.id}`} className="hover:text-leash">{shelter.name}</Link>
              </h2>
              <p className="mt-1 text-muted">{shelter.city}</p>
            </div>
            <p>{shelter.description}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
