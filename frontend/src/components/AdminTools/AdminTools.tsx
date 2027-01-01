import { SearchIcon } from "../SearchIcon/SearchIcon";
import "./AdminTools.css";

interface Props<S> {
  title: string;
  /** Підказка в полі пошуку */
  placeholder: string;
  search: string;
  onSearch: (search: string) => void;
  /** Кнопки фільтра. status null означає «Усі» */
  filters: { status: S | null; label: string }[];
  filter: S | null;
  onFilter: (status: S | null) => void;
}

/** Верх списку в кабінеті адміна: заголовок, пошук і фільтр за статусом. Однаковий для притулків і тварин. */
export function AdminTools<S>({ title, placeholder, search, onSearch, filters, filter, onFilter }: Props<S>) {
  return (
    <>
      <div className="admin-tools-top">
        <h2 className="section-title">{title}</h2>
        <label className="admin-search focus-frame">
          <input
            type="search"
            aria-label={`Пошук: ${placeholder}`}
            placeholder={placeholder}
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="admin-search-input"
          />
          <SearchIcon />
        </label>
      </div>
      <div role="group" aria-label="Статус" className="pill-group admin-filters">
        {filters.map(({ status, label }) => (
          <button
            key={label}
            type="button"
            aria-pressed={filter === status}
            onClick={() => onFilter(status)}
            className="pill"
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );
}
