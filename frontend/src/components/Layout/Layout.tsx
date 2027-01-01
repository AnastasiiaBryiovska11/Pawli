import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigationType } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { AccountPhoto } from "../AccountPhoto/AccountPhoto";
import { HeadShapeDefs } from "../HeadShape/HeadShape";
import { Logo } from "../Logo/Logo";
import { NotificationBell } from "../NotificationBell/NotificationBell";
import { Wave } from "../Wave/Wave";
import "./Layout.css";

// Кнопки в шапці. Щоб додати ще одну, досить дописати рядок
const headerLinks = [
  { to: "/animals", label: "Тварини" },
  { to: "/match", label: "Підбір" },
  //{ to: "/shelters", label: "Притулки" },
];
// У підвалі ще й кабінет: у шапці на нього веде фото людини
const footerLinks = [...headerLinks, { to: "/account", label: "Мій кабінет" }];

export function Layout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const { account, loading, logout } = useAuth();

  // Нову сторінку показуємо згори. Після кнопки «Назад» (POP) місце на сторінці відновлює браузер
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  // Головна сторінка має секції на всю ширину та власне оформлення переходу до футера
  const isHome = pathname === "/";
  // Вхід і реєстрація: пісочне тло на всю ширину, у шапці й підвалі лише логотип
  const isAuth = /^\/(login|register|auth\/callback)\/?$/.test(pathname);

  // У самому кабінеті посилання на кабінет зайве, тому там кнопка «Вийти»
  const isAccount = /^\/(account(\/animals)?|admin(\/(shelters|animals))?)\/?$/.test(pathname);
  // Форми кабінету мають таке саме пісочне тло, як вхід
  const isAccountForm = /^\/account\/(edit|animals\/[^/]+|applications\/[^/]+\/report)\/?$/.test(pathname);

  // Питання підбору теж на пісочному тлі, а результат на білому під пісочною смугою
  const isQuestions = /^\/match\/questions\/?$/.test(pathname);
  const isMatch = /^\/match\/?$/.test(pathname);

  // Каталог, сторінка тварини і запит на неї: пісочна смуга на всю ширину
  const isAnimal = /^\/animals(\/[^/]+(\/apply)?)?\/?$/.test(pathname);
  // Сторінка притулку чи людини: пісочна смуга, як у кабінеті
  const isOwner = /^\/(shelters|users)\/[^/]+\/?$/.test(pathname);
  // Один запит у кабінеті власника
  const isRequest = /^\/account\/requests\/[^/]+\/?$/.test(pathname);
  // «Запит надіслано» закінчується пагорбом, як і головна, тому хвиля над підвалом не потрібна
  const isSent = /^\/request-sent\/?$/.test(pathname);

  // Сторінки з кольоровим тлом на всю ширину екрана самі задають відступи
  const isWide =
    isHome || isAuth || isAccount || isAccountForm || isQuestions || isMatch || isAnimal || isOwner || isRequest || isSent;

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
        className="header-account"
      >
        <AccountPhoto url={account.avatar_url} />
      </Link>
    );
  }

  return (
    <div className="layout">
      <HeadShapeDefs />

      <header className="container-page header">
        <Logo />
        {/* NavLink сам ставить aria-current="page" на кнопку розділу, в якому ми зараз */}
        {!isAuth && (
          <nav aria-label="Головне меню" className="header-nav">
            {headerLinks.map((link) => (
              <NavLink key={link.to} to={link.to} className="header-link">{link.label}</NavLink>
            ))}
          </nav>
        )}
        <div className="header-actions">
          {/* Сповіщення стосуються запитів на тварин, тому адміну дзвіночок не потрібен */}
          {account && account.role !== "admin" && !isAuth && <NotificationBell />}
          {headerAction()}
        </div>
      </header>

      <main className={isWide ? "main" : "main main-padded container-page"}>
        <Outlet />
      </main>

      <footer>
        {!isHome && !isSent && <Wave className={isAuth || isAccountForm || isQuestions ? "wave-sand-brown" : "wave-brown"} />}
        <div className="brown-background">
          <div className="container-page footer-content">
            <Logo />
            {!isAuth && (
              <nav aria-label="Розділи сайту" className="footer-nav">
                {footerLinks.map((link) => (
                  <Link key={link.to} to={link.to}>{link.label}</Link>
                ))}
              </nav>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
