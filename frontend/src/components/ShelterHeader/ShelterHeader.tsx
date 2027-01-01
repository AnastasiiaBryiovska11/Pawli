import { Link, NavLink } from "react-router-dom";
import { AccountHeader } from "../AccountHeader/AccountHeader";
import { AccountPhoto } from "../AccountPhoto/AccountPhoto";
import { useAccount } from "../RequireAccount/RequireAccount";
import "./ShelterHeader.css";

/** Верх кабінету притулку: назва, фото, якщо воно є, і вкладки «Запити» та «Тварини». */
export function ShelterHeader() {
  const account = useAccount();

  return (
    <>
      <AccountHeader
        title={`Притулок «${account.name}»`}
        photo={account.avatar_url && <AccountPhoto url={account.avatar_url} large />}
      >
        <nav aria-label="Кабінет притулку" className="pill-group shelter-tabs">
          {/* NavLink сам ставить aria-current="page" на відкриту вкладку */}
          <NavLink to="/account" end className="pill">Запити</NavLink>
          <NavLink to="/account/animals" className="pill">Тварини</NavLink>
          <Link to="/account/edit" className="text-link shelter-tabs-edit">Змінити дані</Link>
        </nav>
      </AccountHeader>
      {account.shelter_status === "pending" && (
        <p className="container-page shelter-notice">
          <span className="shelter-notice-text">
            Притулок чекає на затвердження. Тварин можна додавати вже зараз: на сайті вони з’являться разом із притулком,
            коли його перевірить адміністратор.
          </span>
        </p>
      )}
      {account.shelter_status === "rejected" && (
        <p className="container-page shelter-notice">
          <span className="shelter-notice-text">
            Адміністратор заблокував притулок, тому його й тварин зараз не видно на сайті.
          </span>
        </p>
      )}
    </>
  );
}
