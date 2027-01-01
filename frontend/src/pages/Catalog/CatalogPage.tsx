import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimalCard } from "../../components/AnimalCard/AnimalCard";
import { EarCard } from "../../components/EarCard/EarCard";
import { Message } from "../../components/Message/Message";
import { SearchIcon } from "../../components/SearchIcon/SearchIcon";
import { Wave } from "../../components/Wave/Wave";
import { useApi } from "../../hooks/useApi";
import { formatWaiting, sexOptions, toSpeciesOptions } from "../../lib/format";
import type { Animal, Species } from "../../types";
import "./CatalogPage.css";

/** Каталог: пошук, фільтри і всі тварини, які чекають на дім. */
export function CatalogPage() {
  // Фільтри зберігаються в адресі, тому посилання на результат можна надіслати
  const [params, setParams] = useSearchParams();
  // Адреса змінилася - useApi сам просить у backend новий список
  const { data: animals, error } = useApi<Animal[]>(`/animals?${params}`);
  const { data: species } = useApi<Species[]>("/species");
  const { data: cities } = useApi<string[]>("/animals/cities");

  const search = params.get("search") ?? "";
  const city = params.get("city") ?? "";

  // На телефоні фільтри сховано під кнопкою. На широкому екрані вони відкриті завжди, це робить CSS
  const [filtersOpen, setFiltersOpen] = useState(false);
  const usedFilters = ["species", "sex", "city", "children"].filter((name) => params.get(name)).length;

  function setFilter(name: string, value: string) {
    setParams(
      (prev) => {
        if (value) prev.set(name, value);
        else prev.delete(name);
        return prev;
      },
      { replace: true },
    );
  }

  /** Фільтри прибираємо, а ім'я в полі пошуку лишаємо. */
  function resetFilters() {
    setParams(search ? { search } : {}, { replace: true });
  }

  /** Список галочок одного фільтра. Кілька позначених лежать в адресі через кому: species=dog,cat */
  function renderCheckboxes(name: string, options: { value: string; label: string }[]) {
    const selected = params.get(name)?.split(",") ?? [];
    return options.map(({ value, label }) => (
      <label key={value} className="catalog-option">
        <input
          type="checkbox"
          className="catalog-checkbox"
          checked={selected.includes(value)}
          onChange={(e) =>
            setFilter(name, (e.target.checked ? [...selected, value] : selected.filter((v) => v !== value)).join(","))
          }
        />
        {label}
      </label>
    ));
  }

  return (
    <>
      <section>
        <Wave className="wave-sand" />
        <div className="sand-background">
          <div className="container-page catalog-header">
            <div>
              <Link to="/" className="text-link">На головну</Link>
              <h1 className="catalog-title">Чекають на тебе</h1>
              <p role="status" className="catalog-count">{animals && formatWaiting(animals.length)}</p>
            </div>
            <div className="catalog-tools">
              <label className="catalog-search focus-frame">
                <SearchIcon />
                <input
                  type="search"
                  aria-label="Пошук за ім'ям або породою"
                  placeholder="Ім'я"
                  className="catalog-search-input"
                  value={search}
                  onChange={(e) => setFilter("search", e.target.value)}
                />
              </label>
              <Link to="/match" className="button-light catalog-match">Підбір за стилем життя</Link>
            </div>
          </div>
        </div>
        <Wave className="wave-sand-white" />
      </section>

      <div className="container-page page-content catalog">
        <button
          type="button"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen(!filtersOpen)}
          className="button catalog-filters-button"
        >
          {filtersOpen ? "Сховати фільтри" : usedFilters > 0 ? `Фільтри: ${usedFilters}` : "Фільтри"}
        </button>
        <aside className={filtersOpen ? "catalog-filters" : "catalog-filters catalog-filters-closed"}>
          <EarCard color="beige">
            <h2 className="card-title">Фільтри</h2>
            <div className="catalog-filters-list">
              <fieldset className="catalog-species">
                <legend className="catalog-filter-title">Тип</legend>
                {renderCheckboxes("species", toSpeciesOptions(species ?? []))}
              </fieldset>
              <fieldset>
                <legend className="catalog-filter-title">Стать</legend>
                {renderCheckboxes("sex", sexOptions)}
              </fieldset>
              <label>
                <span className="catalog-filter-title">Місто</span>
                <select className="catalog-city" value={city} onChange={(e) => setFilter("city", e.target.value)}>
                  <option value="">Усі міста</option>
                  {/* Поки список міст завантажується, показуємо місто з адреси */}
                  {(cities ?? (city ? [city] : [])).map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
              </label>
              <div className="catalog-filters-wide">
                {renderCheckboxes("children", [{ value: "true", label: "Ладнає з дітьми" }])}
              </div>
            </div>
            <button type="button" onClick={resetFilters} className="catalog-reset">Скинути фільтри</button>
          </EarCard>
        </aside>

        <div>
          {!animals && <Message>{error ?? "Завантажуємо тварин…"}</Message>}
          {animals?.length === 0 && <Message>Нікого не знайдено. Спробуй змінити ім'я або фільтри.</Message>}
          <div className="animal-grid animal-grid-three">
            {animals?.map((animal) => <AnimalCard key={animal.id} animal={animal} />)}
          </div>
        </div>
      </div>
    </>
  );
}
