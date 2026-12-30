import { Link, NavLink } from "react-router-dom";
import { AccountHeader } from "./AccountHeader";
import { useAccount } from "./RequireAccount";

/** Верх кабінету притулку: назва і вкладки «Запити» та «Тварини». */
export function ShelterHeader() {
  const account = useAccount();

  return (
    <AccountHeader title={`Притулок «${account.name}»`}>
      <nav aria-label="Кабінет притулку" className="mt-4 flex flex-wrap items-center gap-3">
        {/* NavLink сам ставить aria-current="page" на відкриту вкладку */}
        <NavLink to="/account" end className="pill">Запити</NavLink>
        <NavLink to="/account/animals" className="pill">Тварини</NavLink>
        <Link to="/account/edit" className="text-link sm:ml-3">Змінити дані</Link>
      </nav>
    </AccountHeader>
  );
}
