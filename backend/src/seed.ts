// Записує тестові притулки й тварин у Supabase. Запускати один раз:
//   npm run seed пароль
// Пароль придумай сама: з ним можна буде ввійти як тестовий притулок.
import { supabase } from "./config/supabase.js";
import { animals, shelters } from "./data/demo.js";

const password = process.argv[2];

/** Показує пояснення і зупиняє скрипт. */
function stop(message: string): never {
  console.error(message);
  process.exit(1);
}

if (!supabase) stop("Спершу заповни backend/.env: без ключів Supabase записувати нікуди.");
if (!password || password.length < 8) stop("Додай пароль, щонайменше 8 символів: npm run seed пароль");

const created: string[] = [];

try {
  // У новій базі id інші, тому шукаємо тип за назвою
  const { data: species, error: speciesError } = await supabase.from("species").select("id, name");
  if (speciesError) throw speciesError;

  for (const { email, name, city, phone, address, description } of shelters) {
    const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
    if (error) throw error.code === "email_exists" ? new Error(`${email} уже є в базі`) : error;
    const id = data.user.id;
    created.push(id);

    const account = await supabase.from("accounts").insert({ id, role: "shelter", name, city, phone });
    if (account.error) throw account.error;
    const shelter = await supabase.from("shelters").insert({ id, address, description, status: "approved" });
    if (shelter.error) throw shelter.error;
  }

  const rows = animals.map(({ id, species: type, owner, photos, ...animal }) => ({
    ...animal,
    species_id: species.find((s) => s.name === type.name)?.id,
    owner_id: created[shelters.findIndex((s) => s.id === owner.id)],
  }));
  const { error } = await supabase.from("animals").insert(rows);
  if (error) throw error;

  console.log(`Готово: притулків ${created.length}, тварин ${rows.length}.`);
  console.log(`Вхід як притулок: ${shelters[0].email} і твій пароль.`);
} catch (error) {
  // Не лишаємо в базі половину даних
  for (const id of created) await supabase.auth.admin.deleteUser(id);
  stop(`Тестові дані не записано. ${(error as Error).message}`);
}
