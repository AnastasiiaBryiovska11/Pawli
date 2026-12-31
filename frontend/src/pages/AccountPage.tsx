import { Link } from "react-router-dom";
import { AccountHeader } from "../components/AccountHeader";
import { AccountPhoto } from "../components/AccountPhoto";
import { MyAnswers } from "../components/MyAnswers";
import { OwnAnimals } from "../components/OwnAnimals";
import { ReceivedRequests } from "../components/ReceivedRequests";
import { useAccount } from "../components/RequireAccount";
import { SentApplications } from "../components/SentApplications";
import { ShelterHeader } from "../components/ShelterHeader";
import { useApi } from "../hooks/useApi";
import type { Animal } from "../types";

/** Кабінет. Адреса одна для всіх, а вигляд залежить від ролі. */
export function AccountPage() {
  const { role } = useAccount();
  return role === "shelter" ? <ShelterAccount /> : <UserAccount />;
}

/** Притулок спершу бачить запити на своїх тварин. */
function ShelterAccount() {
  return (
    <>
      <ShelterHeader />
      <section aria-label="Запити" className="container-page pt-4 pb-12">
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
        <p className="mt-4 flex flex-wrap gap-x-7 gap-y-2">
          <span className="break-all">{account.email}</span>
          {account.phone && <span>{account.phone}</span>}
          <Link to="/account/edit" className="text-link">Змінити дані</Link>
        </p>
      </AccountHeader>
      <div className="container-page grid items-start gap-13 pt-4 pb-12 lg:grid-cols-[1fr_364px]">
        <section>
          <h2 className="sm:text-[44px]">Мої запити</h2>
          <SentApplications />
        </section>
        {/* Без цього div картка розтягнулася б на висоту списку запитів */}
        <div><MyAnswers /></div>
      </div>
      <UserAnimals />
    </>
  );
}

/** Звичайна людина теж може віддавати тварин. Поки вона нікого не виставила, цього блоку немає. */
function UserAnimals() {
  const { data: animals } = useApi<Animal[]>("/account/animals");
  if (!animals?.length) return null;

  return (
    <div className="container-page grid gap-13 pb-12">
      <OwnAnimals title="Мої тварини" animals={animals} />
      <section>
        <h2 className="mb-6 sm:text-[44px]">Запити на моїх тварин</h2>
        <ReceivedRequests />
      </section>
    </div>
  );
}
