import { Link, Navigate } from "react-router-dom";
import { AccountHeader } from "../../components/AccountHeader/AccountHeader";
import { AccountPhoto } from "../../components/AccountPhoto/AccountPhoto";
import { Message } from "../../components/Message/Message";
import { MyAnswers } from "../../components/MyAnswers/MyAnswers";
import { OwnAnimals } from "../../components/OwnAnimals/OwnAnimals";
import { ReceivedRequests } from "../../components/ReceivedRequests/ReceivedRequests";
import { useAccount } from "../../components/RequireAccount/RequireAccount";
import { SentApplications } from "../../components/SentApplications/SentApplications";
import { ShelterHeader } from "../../components/ShelterHeader/ShelterHeader";
import { useApi } from "../../hooks/useApi";
import type { Animal } from "../../types";
import "./AccountPage.css";

/** Кабінет. Адреса одна для всіх, а вигляд залежить від ролі. */
export function AccountPage() {
  const { role } = useAccount();
  // В адміна свій кабінет з іншими вкладками
  if (role === "admin") return <Navigate to="/admin" replace />;
  return role === "shelter" ? <ShelterAccount /> : <UserAccount />;
}

/** Притулок спершу бачить запити на своїх тварин. */
function ShelterAccount() {
  return (
    <>
      <ShelterHeader />
      <section aria-label="Запити" className="container-page page-content">
        <ReceivedRequests />
      </section>
    </>
  );
}

function UserAccount() {
  const account = useAccount();

  return (
    <>
      <AccountHeader title={account.name} photo={<AccountPhoto url={account.avatar_url} large />}>
        <p className="account-info">
          <span className="account-email">{account.email}</span>
          {account.phone && <span>{account.phone}</span>}
          <Link to="/account/edit" className="text-link">Змінити дані</Link>
        </p>
      </AccountHeader>
      <div className="container-page page-content account-columns">
        <section>
          <h2 className="section-title">Мої запити</h2>
          <SentApplications />
        </section>
        {/* Без цього div картка розтягнулася б на висоту списку запитів */}
        <div><MyAnswers /></div>
      </div>
      <UserAnimals />
    </>
  );
}

/** Звичайна людина теж може віддавати тварин. Розділ видно завжди, щоб можна було додати першу. */
function UserAnimals() {
  const { data: animals, error } = useApi<Animal[]>("/account/animals");

  return (
    <div className="container-page account-animals">
      {animals ? (
        <OwnAnimals title="Мої тварини" animals={animals} />
      ) : (
        <Message>{error ?? "Завантажуємо твоїх тварин…"}</Message>
      )}
      {/* Поки тварин немає, запитів на них теж бути не може */}
      {animals && animals.length > 0 && (
        <section>
          <h2 className="section-title account-requests-title">Запити на моїх тварин</h2>
          <ReceivedRequests />
        </section>
      )}
    </div>
  );
}
