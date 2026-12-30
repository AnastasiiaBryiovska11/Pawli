import { PagePlan } from "../../components/PagePlan/PagePlan";

export function ReportPage() {
  return (
    <PagePlan
      title="Звіт про адаптацію"
      stage={7}
      items={[
        "як почувається тварина в новому домі",
        "опис і фотографії",
        "попередні звіти",
      ]}
    />
  );
}
