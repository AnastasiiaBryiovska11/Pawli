import { type FormEvent, useState } from "react";

/** Надсилання будь-якої форми: збирає поля, показує очікування і текст помилки. */
export function useForm(send: (data: Record<string, FormDataEntryValue>, form: FormData) => Promise<void>) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  /** Виконує дію, а якщо вона не вдалася, показує пояснення. */
  async function run(action: () => Promise<void>) {
    setMessage("");
    setSending(true);
    try {
      await action();
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // щоб браузер не перезавантажив сторінку
    // FormData збирає всі поля форми за їхніми name
    const form = new FormData(event.currentTarget);
    // Звичайній формі досить простого об'єкта, а сама form потрібна тій, де є файл
    run(() => send(Object.fromEntries(form), form));
  }

  return { message, sending, run, handleSubmit };
}
