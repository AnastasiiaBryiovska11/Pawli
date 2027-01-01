// Запобіжник: тест, який спробує вийти в інтернет, упаде.
// Базу замінює fakeSupabase.ts, тож файл backend/.env із ключами тут навіть не читається.
global.fetch = () => {
  throw new Error("Тести не мають звертатися до інтернету");
};
process.env.SUPABASE_URL = "http://fake.invalid";
process.env.SUPABASE_SECRET_KEY = "fake-key";
