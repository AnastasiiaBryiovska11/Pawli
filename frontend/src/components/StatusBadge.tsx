import type { AnimalStatus, Application } from "../types";

const colors = {
  sand: "bg-sand",
  beige: "bg-beige",
  brown: "bg-brown text-white",
};

function Badge({ color, children }: { color: keyof typeof colors; children: string }) {
  return (
    <span className={`inline-block rounded-full px-4 py-1 text-base font-extrabold ${colors[color]}`}>{children}</span>
  );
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
