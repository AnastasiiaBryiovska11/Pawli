import { NavLink } from "react-router-dom";
import { AccountHeader } from "../AccountHeader/AccountHeader";
import "./AdminHeader.css";

/** Верх кабінету адміна: заголовок і вкладки. */
export function AdminHeader() {
  return (
    <AccountHeader title="Адміністратор">
      <nav aria-label="Кабінет адміністратора" className="pill-group admin-tabs">
        {/* NavLink сам ставить aria-current="page" на відкриту вкладку */}
        <NavLink to="/admin" end className="pill">Огляд</NavLink>
        <NavLink to="/admin/shelters" className="pill">Притулки</NavLink>
        <NavLink to="/admin/animals" className="pill">Тварини</NavLink>
      </nav>
    </AccountHeader>
  );
}
