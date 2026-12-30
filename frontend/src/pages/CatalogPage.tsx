import { useSearchParams } from "react-router-dom";
import { AnimalGrid } from "../components/AnimalGrid";
import { useApi } from "../hooks/useApi";
import type { Species } from "../types";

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
      <div className="my-8 grid items-end gap-4 rounded-2xl bg-mist p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label>
          <span className="mb-1 block text-sm">Ім'я або порода</span>
          <input
            type="search"
            className="field"
            value={params.get("search") ?? ""}
            onChange={(e) => setFilter("search", e.target.value)}
          />
        </label>
        <label>
          <span className="mb-1 block text-sm">Тип</span>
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
          <span className="mb-1 block text-sm">Стать</span>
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
        <label className="flex items-center gap-3 py-2.5">
          <input
            type="checkbox"
            className="size-5 accent-leash"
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
