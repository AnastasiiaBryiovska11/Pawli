import { PagePlan } from "../components/PagePlan";

export function AnimalFormPage() {
  return (
    <PagePlan
      title="Дані тварини"
      stage={6}
      items={["форма, щоб додати або змінити тварину", "завантаження фотографій"]}
    />
  );
}
