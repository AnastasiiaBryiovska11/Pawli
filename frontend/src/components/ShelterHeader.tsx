import { Link, NavLink } from "react-router-dom";
import { AccountHeader } from "./AccountHeader";
import { useAccount } from "./RequireAccount";

// Перевірений притулок пояснень не потребує
const statusText = {
  pending: "Дані притулку на перевірці. Коли адміністратор їх схвалить, притулок з’явиться на сайті.",
  rejected: "Дані притулку не пройшли перевірку.",
  approved: null,
};

/** Верх кабінету притулку: назва і вкладки «Запити» та «Тварини». */
export function ShelterHeader() {
  const account = useAccount();
  const status = account.shelter_status && statusText[account.shelter_status];

  return (
    <AccountHeader title={`Притулок «${account.name}»`}>
      {status && <p className="mt-3 max-w-xl">{status}</p>}
      <nav aria-label="Кабінет притулку" className="mt-4 flex flex-wrap items-center gap-3">
        {/* NavLink сам ставить aria-current="page" на відкриту вкладку */}
        <NavLink to="/account" end className="pill">Запити</NavLink>
        <NavLink to="/account/animals" className="pill">Тварини</NavLink>
        <Link to="/account/edit" className="text-link sm:ml-3">Змінити дані</Link>
      </nav>
    </AccountHeader>
  );
}
