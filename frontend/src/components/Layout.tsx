import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { AccountPhoto } from "./AccountPhoto";
import { HeadShapeDefs } from "./HeadShape";
import { Logo } from "./Logo";
import { Wave } from "./Wave";

const links = [
  { to: "/animals", label: "Тварини" },
  { to: "/match", label: "Підбір" },
  { to: "/shelters", label: "Притулки" },
  { to: "/account", label: "Мій кабінет" },
];

export function Layout() {
  const { pathname } = useLocation();
  const { account, loading, logout } = useAuth();
  // Головна сторінка має секції на всю ширину та власне оформлення переходу до футера
  const isHome = pathname === "/";
  // Вхід і реєстрація: пісочне тло на всю ширину, у шапці й підвалі лише логотип
  const isAuth = /^\/(login|register|auth\/callback)\/?$/.test(pathname);

  // У самому кабінеті посилання на кабінет зайве, тому там кнопка «Вийти»
  const isAccount = /^\/account(\/animals)?\/?$/.test(pathname);
  // Форми кабінету мають таке саме пісочне тло, як вхід
  const isAccountForm = /^\/account\/(edit|animals\/new)\/?$/.test(pathname);

  // Питання підбору теж на пісочному тлі, а результат на білому під пісочною смугою
  const isQuestions = /^\/match\/questions\/?$/.test(pathname);
  const isMatch = /^\/match\/?$/.test(pathname);

  // Сторінка однієї тварини: пісочна смуга з фото на всю ширину
  const isAnimal = /^\/animals\/[^/]+\/?$/.test(pathname);

  // Сторінки з кольоровим тлом на всю ширину екрана самі задають відступи
  const isWide = isHome || isAuth || isAccount || isAccountForm || isQuestions || isMatch || isAnimal;

  // Що стоїть у шапці праворуч: гостю «Увійти», власнику акаунта його фото (веде в кабінет) або «Вийти»
  function headerAction() {
    if (isAuth || loading) return null;
    if (!account) return <Link to="/login" className="button">Увійти</Link>;
    if (isAccount) return <button type="button" onClick={logout} className="button">Вийти</button>;
    return (
      <Link
        to="/account"
        aria-label="Мій кабінет"
        title="Мій кабінет"
        className="rounded-full p-1 transition-transform hover:scale-105 motion-reduce:transition-none"
      >
        <AccountPhoto url={account.avatar_url} />
      </Link>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <HeadShapeDefs />

      <header className="container-page flex items-center justify-between gap-4 py-5">
        <Logo />
        {headerAction()}
      </header>

      <main className={isWide ? "flex-1" : "container-page flex-1 py-10"}>
        <Outlet />
      </main>

      <footer>
        {!isHome && <Wave className={isAuth || isAccountForm || isQuestions ? "bg-sand text-brown" : "text-brown"} />}
        <div className="bg-brown text-white">
          <div className="container-page flex flex-wrap items-center justify-between gap-x-8 gap-y-6 py-10">
            <Logo />
            {!isAuth && (
              <nav aria-label="Розділи сайту" className="flex flex-wrap gap-x-8 gap-y-3 font-extrabold">
                {links.map((link) => (
                  <Link key={link.to} to={link.to} className="underline-offset-4 hover:underline">
                    {link.label}
                  </Link>
                ))}
              </nav>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
