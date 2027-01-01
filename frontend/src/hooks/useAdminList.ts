import { useState } from "react";
import { apiPut } from "../api/client";
import { useApi } from "./useApi";

interface Item {
  id: string | number;
  status: string;
}

/** Список у кабінеті адміна: завантажує його і змінює статус одного рядка. */
export function useAdminList<T extends Item>(path: string) {
  const { data, error } = useApi<T[]>(path);
  // Статуси, які адмін щойно змінив. Завдяки їм не треба завантажувати весь список ще раз
  const [changed, setChanged] = useState<Record<string, T["status"]>>({});
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const items = data?.map((item) => ({ ...item, status: changed[item.id] ?? item.status }));

  async function change(id: T["id"], body: object) {
    setMessage("");
    setSending(true);
    try {
      // Backend повертає статус, який справді записався в базу
      const { status } = await apiPut<T>(`${path}/${id}`, body);
      setChanged((prev) => ({ ...prev, [id]: status }));
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  return { items, error, message, sending, change };
}
