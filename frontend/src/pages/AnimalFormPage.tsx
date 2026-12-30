import { PagePlan } from "../components/PagePlan";

/** «Редагувати» в кабінеті. Поки заглушка, додавання вже працює в AddAnimalPage. */
export function AnimalFormPage() {
  return (
    <PagePlan
      title="Дані тварини"
      stage={6}
      items={["зміна даних тварини", "заміна фотографії"]}
    />
  );
}
