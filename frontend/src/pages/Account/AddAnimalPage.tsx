import { apiPostForm } from "../../api/client";
import { AnimalForm } from "../../components/AnimalForm/AnimalForm";
import { AuthCard } from "../../components/AuthCard/AuthCard";

/** «Додати тварину». Форма одна для притулку і людини. */
export function AddAnimalPage() {
  return (
    <AuthCard title="Додати тварину" animal="cat" width="wide">
      <AnimalForm submitText="Зберегти тварину" save={(form) => apiPostForm("/account/animals", form)} />
    </AuthCard>
  );
}
