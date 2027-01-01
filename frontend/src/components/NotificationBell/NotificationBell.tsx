import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet, apiPut } from "../../api/client";
import { formatDayTime, formatNotification } from "../../lib/format";
import type { Notification } from "../../types";
import "./NotificationBell.css";

// Як часто питаємо backend, чи є щось нове
const REFRESH_MS = 30_000;

/** Куди веде сповіщення: власника до запиту на його тварину, а людину до її запитів у кабінеті. */
const linkTo = ({ type, application }: Notification) =>
  type === "status_changed" ? "/account" : `/account/requests/${application.id}`;

/** Дзвіночок у шапці: кількість непрочитаних сповіщень і список, який відкривається після натискання. */
export function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const bell = useRef<HTMLDivElement>(null);
  const unread = notifications.filter((notification) => !notification.is_read).length;

  // Завантажуємо сповіщення одразу, а далі кожні 30 секунд
  useEffect(() => {
    // Якщо сервер не відповів, лишаємо те, що вже показано: через дзвіночок сторінка не має ламатися
    const load = () => apiGet<Notification[]>("/account/notifications").then(setNotifications).catch(() => {});
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  // Відкритий список закривають Escape або натискання поза ним
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const onPress = (event: PointerEvent) => !bell.current?.contains(event.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  // Backend позначає сповіщення прочитаними і повертає оновлений список
  const markRead = (path: string) => apiPut<Notification[]>(path, {}).then(setNotifications).catch(() => {});

  function openNotification({ id, is_read }: Notification) {
    setOpen(false);
    if (!is_read) markRead(`/account/notifications/${id}/read`);
  }

  return (
    <div ref={bell}>
      <button
        type="button"
        aria-expanded={open}
        aria-label={unread > 0 ? `Сповіщення, непрочитаних: ${unread}` : "Сповіщення"}
        title="Сповіщення"
        onClick={() => setOpen(!open)}
        className="bell-button"
      >
        <BellIcon />
        {unread > 0 && <span className="bell-count">{unread > 9 ? "9+" : unread}</span>}
      </button>

      {open && (
        <section aria-label="Сповіщення" className="bell-panel">
          <div className="bell-top">
            <h2 className="bell-title">Сповіщення</h2>
            {unread > 0 && (
              <button type="button" onClick={() => markRead("/account/notifications/read")} className="text-link bell-read-all">
                Прочитати всі
              </button>
            )}
          </div>
          {notifications.length === 0 && <p className="bell-empty">Поки що нічого нового.</p>}
          <ul className="bell-list">
            {notifications.map((notification) => (
              <li key={notification.id}>
                <Link
                  to={linkTo(notification)}
                  onClick={() => openNotification(notification)}
                  className={notification.is_read ? "bell-item" : "bell-item bell-item-new"}
                >
                  {!notification.is_read && <span className="sr-only">Нове: </span>}
                  {formatNotification(notification)}
                  <span className="bell-time">{formatDayTime(notification.created_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function BellIcon() {
  return (
    <svg
      viewBox="0 0 48 52"
      className="bell-icon"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M24 3v4M8 38c4-5 4-9 4-15a12 13 0 0 1 24 0c0 6 0 10 4 15 1 2 0 3-2 3H10c-2 0-3-1-2-3Z" />
      <path d="M18.5 46a6 5 0 0 0 11 0" />
    </svg>
  );
}
