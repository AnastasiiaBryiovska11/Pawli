import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;

/** Новий клієнт Supabase. Повертає null, якщо ключів у .env немає. */
export const createSupabase = () =>
  url && key
    ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    : null;

// Спільний клієнт для запитів до бази. Якщо він null, сервіси беруть демо-дані.
// Не викликай на ньому signInWithPassword: далі він діятиме від імені того,
// хто ввійшов, і база відмовить у доступі. Для входу є окремий клієнт у services/auth.ts.
export const supabase = createSupabase();
