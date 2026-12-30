// Вигадані дані. Сайт показує їх, поки не підключено Supabase,
// а команда npm run seed записує їх у базу.
import type { Animal, Shelter, Species } from "../types.js";

export const species: Species[] = [
  { id: 1, name: "Собака" },
  { id: 2, name: "Кіт" },
  { id: 3, name: "Кролик" },
  { id: 4, name: "Папуга" },
];

export const shelters: Required<Shelter>[] = [
  {
    id: "00000000-0000-4000-8000-000000000001", name: "Теплий дім", city: "Львів", address: "вул. Прикладна, 1",
    phone: "+380 00 000 00 01", email: "dim@example.com",
    description: "Приймаємо собак і котів, лікуємо та готуємо їх до життя в родині.",
  },
  {
    id: "00000000-0000-4000-8000-000000000002", name: "Хвостата варта", city: "Київ", address: "вул. Зразкова, 12",
    phone: "+380 00 000 00 02", email: "varta@example.com",
    description: "Невеликий притулок волонтерів. Допомагаємо з першими тижнями адаптації.",
  },
  {
    id: "00000000-0000-4000-8000-000000000003", name: "Мала лапка", city: "Івано-Франківськ", address: "вул. Тестова, 7",
    phone: "+380 00 000 00 03", email: "lapka@example.com",
    description: "Спеціалізуємося на дрібних тваринах: кроликах і папугах.",
  },
];

// s - номер типу, h - номер притулку зі списків вище
type Row = Omit<Animal, "species" | "owner" | "photos" | "status"> & { s: number; h: number };

const rows: Row[] = [
  { id: 1, s: 1, h: 1, name: "Барні", breed: "Метис лабрадора", sex: 1, birth_date: "2023-04-10", color: "Палевий", size: 3, vaccinated: true, sterilized: true, description: "Барні чекає на родину понад пів року. Товариський, любить гратися з м'ячем і довго гуляти. Знає команди «сидіти» і «поруч».", activity_level: 3, indoor: true, trained: true, good_with_children: true, good_with_pets: true, has_special_needs: false },
  { id: 2, s: 2, h: 1, name: "Мурка", breed: null, sex: 0, birth_date: "2021-08-01", color: "Сіра", size: 1, vaccinated: true, sterilized: true, description: "Мурка спокійна й любить тишу. Звикла до життя у квартирі й охайно користується лотком.", activity_level: 1, indoor: true, trained: true, good_with_children: true, good_with_pets: false, has_special_needs: false },
  { id: 3, s: 1, h: 2, name: "Грім", breed: "Німецька вівчарка", sex: 1, birth_date: "2020-02-15", color: "Чорно-рудий", size: 3, vaccinated: true, sterilized: false, description: "Грім відданий, але насторожений до незнайомців. Потребує подвір'я і господаря, який уже мав великих собак.", activity_level: 3, indoor: false, trained: true, good_with_children: false, good_with_pets: false, has_special_needs: false },
  { id: 4, s: 2, h: 2, name: "Сірко", breed: "Метис британця", sex: 1, birth_date: "2025-05-20", color: "Сірий", size: 1, vaccinated: true, sterilized: false, description: "Молодий допитливий кіт, якого знайшли біля школи. Здоровий і щеплений.", activity_level: 2, indoor: true, trained: true, good_with_children: true, good_with_pets: true, has_special_needs: false },
  { id: 5, s: 3, h: 3, name: "Пушинка", breed: "Карликовий кролик", sex: 0, birth_date: "2025-01-12", color: "Біла", size: 1, vaccinated: true, sterilized: false, description: "Пушинка лагідна і трохи полохлива. Їсть із рук, любить щодня бігати по кімнаті.", activity_level: 2, indoor: true, trained: null, good_with_children: true, good_with_pets: false, has_special_needs: false },
  { id: 6, s: 4, h: 3, name: "Кеша", breed: "Хвилястий папуга", sex: 1, birth_date: "2024-03-05", color: "Зелений", size: 1, vaccinated: false, sterilized: false, description: "Кеша балакучий і звик до товариства. Багато щебече зранку і повторює кілька слів.", activity_level: null, indoor: true, trained: null, good_with_children: true, good_with_pets: null, has_special_needs: false },
  { id: 7, s: 1, h: 1, name: "Ласка", breed: "Метис такси", sex: 0, birth_date: "2018-11-20", color: "Руда", size: 1, vaccinated: true, sterilized: true, description: "Ніжна старша собака, якій потрібен спокійний дім. Має хворі суглоби, тому гуляє недовго і без крутих сходів.", activity_level: 1, indoor: true, trained: true, good_with_children: true, good_with_pets: true, has_special_needs: true },
];

export const animals: Animal[] = rows.map(({ s, h, ...row }) => {
  const { id, name, city } = shelters[h - 1];
  return {
    ...row,
    status: "available",
    species: species[s - 1],
    owner: { id, name, city, role: "shelter" },
    photos: [],
  };
});
