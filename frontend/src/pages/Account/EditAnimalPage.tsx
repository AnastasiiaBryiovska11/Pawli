import { useParams } from "react-router-dom";
import { apiPutForm } from "../../api/client";
import { AnimalForm } from "../../components/AnimalForm/AnimalForm";
import { AuthCard } from "../../components/AuthCard/AuthCard";
import { Message } from "../../components/Message/Message";
import { useApi } from "../../hooks/useApi";
import type { Animal } from "../../types";

/** «Редагувати тварину». Та сама форма, що й для нової, але вже заповнена. */
export function EditAnimalPage() {
  const { id } = useParams();
  const path = `/account/animals/${id}`;
  // Чужу тварину backend не віддасть, тоді тут буде «Тварину не знайдено»
  const { data: animal, error } = useApi<Animal>(path);

  return (
    <AuthCard title="Редагувати тварину" animal="cat" width="wide">
      {/* Форму показуємо, коли дані вже є: початкові значення поля беруть лише один раз */}
      {animal ? (
        <AnimalForm animal={animal} submitText="Зберегти зміни" save={(form) => apiPutForm(path, form)} />
      ) : (
        <Message>{error ?? "Завантажуємо дані тварини…"}</Message>
      )}
    </AuthCard>
  );
}
