import { Link, NavLink } from "react-router-dom";
import { AccountHeader } from "../AccountHeader/AccountHeader";
import { useAccount } from "../RequireAccount/RequireAccount";
import "./ShelterHeader.css";

/** Верх кабінету притулку: назва і вкладки «Запити» та «Тварини». */
export function ShelterHeader() {
  const account = useAccount();

  return (
    <AccountHeader title={`Притулок «${account.name}»`}>
      <nav aria-label="Кабінет притулку" className="pill-group shelter-tabs">
        {/* NavLink сам ставить aria-current="page" на відкриту вкладку */}
        <NavLink to="/account" end className="pill">Запити</NavLink>
        <NavLink to="/account/animals" className="pill">Тварини</NavLink>
        <Link to="/account/edit" className="text-link shelter-tabs-edit">Змінити дані</Link>
      </nav>
    </AccountHeader>
  );
}
