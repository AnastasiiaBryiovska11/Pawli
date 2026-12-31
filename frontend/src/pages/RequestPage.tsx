import { PagePlan } from "../components/PagePlan";

export function RequestPage() {
  return (
    <PagePlan
      title="Запит на усиновлення"
      stage={6}
      items={["дані людини та її відповіді", "зміна статусу, час знайомства, коментар"]}
    />
  );
}
