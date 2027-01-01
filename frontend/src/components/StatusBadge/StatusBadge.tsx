import type { AnimalStatus, Application, ShelterStatus } from "../../types";
import "./StatusBadge.css";

function Badge({ color, children }: { color: "sand" | "beige" | "brown"; children: string }) {
  return <span className={`status-badge status-badge-${color}`}>{children}</span>;
}

/** Статус запиту. Назва приходить із бази, з таблиці application_statuses. */
export function ApplicationBadge({ status }: { status: Application["status"] }) {
  // 1 новий, 3 знайомство, 4 схвалено, решта бежеві
  const color = status.id === 1 ? "sand" : status.id === 3 || status.id === 4 ? "brown" : "beige";
  return <Badge color={color}>{status.name}</Badge>;
}

/** Статус тварини для її власника. */
export function AnimalBadge({ status }: { status: AnimalStatus }) {
  if (status === "available") return <Badge color="sand">Шукає дім</Badge>;
  if (status === "reserved") return <Badge color="brown">Знайомство призначено</Badge>;
  if (status === "adopted") return <Badge color="beige">Усиновлено</Badge>;
  return <Badge color="beige">Приховано</Badge>;
}

/** Статус притулку для адміна. */
export function ShelterBadge({ status }: { status: ShelterStatus }) {
  if (status === "pending") return <Badge color="brown">Чекає</Badge>;
  if (status === "approved") return <Badge color="sand">Затверджено</Badge>;
  return <Badge color="beige">Заблоковано</Badge>;
}
