import { useSearchParams } from "react-router-dom";
import { AnimalGrid } from "../../components/AnimalGrid/AnimalGrid";
import { useApi } from "../../hooks/useApi";
import type { Species } from "../../types";
import "./CatalogPage.css";

export function CatalogPage() {
  // Фільтри зберігаються в адресі, тому посилання на результат можна надіслати
  const [params, setParams] = useSearchParams();
  const { data: species } = useApi<Species[]>("/species");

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

  return (
    <>
      <h1>Тварини, які шукають дім</h1>
      <div className="catalog-filters">
        <label>
          <span className="catalog-filter-label">Ім'я або порода</span>
          <input
            type="search"
            className="field"
            value={params.get("search") ?? ""}
            onChange={(e) => setFilter("search", e.target.value)}
          />
        </label>
        <label>
          <span className="catalog-filter-label">Тип</span>
          <select
            className="field"
            value={params.get("species") ?? ""}
            onChange={(e) => setFilter("species", e.target.value)}
          >
            <option value="">Усі</option>
            {species?.map((s) => (
              <option key={s.code} value={s.code}>{s.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="catalog-filter-label">Стать</span>
          <select
            className="field"
            value={params.get("sex") ?? ""}
            onChange={(e) => setFilter("sex", e.target.value)}
          >
            <option value="">Будь-яка</option>
            <option value="male">Хлопчик</option>
            <option value="female">Дівчинка</option>
          </select>
        </label>
        <label className="catalog-checkbox">
          <input
            type="checkbox"
            checked={params.get("children") === "true"}
            onChange={(e) => setFilter("children", e.target.checked ? "true" : "")}
          />
          Ладнає з дітьми
        </label>
      </div>
      <AnimalGrid query={params.toString()} showCount />
    </>
  );
}
