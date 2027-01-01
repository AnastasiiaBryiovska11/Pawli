import { isAuthRetryableFetchError, type User } from "@supabase/supabase-js";
import { createSupabase, supabase } from "../config/supabase.js";
import { HttpError } from "../middleware/errors.js";
import type { Account, Role, Session, ShelterStatus, Who } from "../types.js";

/** Дані для таблиць accounts і shelters. */
export interface Profile {
  role: "user" | "shelter";
  name: string;
  // Лише для притулку
  city?: string;
  address?: string;
  phone?: string;
}

/** Рядок з accounts разом із рядком із shelters, якщо це притулок. */
interface AccountRow {
  id: string;
  role: Role;
  name: string;
  phone: string | null;
  city: string | null;
  // undefined, поки стовпця в базі ще немає
  photo_url?: string | null;
  shelter: { status: ShelterStatus; address: string; description: string } | null;
}

export type SignInResult = Who & { session: Session };

/** Клієнт Supabase або зрозуміла помилка, якщо сайт працює на демо-даних. */
export function db() {
  if (!supabase) throw new HttpError(503, "Для входу треба підключити Supabase");
  return supabase;
}

/** Акаунт користувача Supabase. Пошта і фото з Google лежать окремо, в auth.users, тому додаємо їх тут. */
export async function whoIs(user: User): Promise<Who> {
  const email = user.email!;
  const { data, error } = await db()
    .from("accounts")
    // Зірочка замість списку: вхід працює і тоді, коли стовпець photo_url ще не додано
    .select("*, shelter:shelters(status, address, description)")
    .eq("id", user.id)
    .maybeSingle<AccountRow>();
  if (error) throw error;
  // Ім'я приходить від Google, його підставимо у форму «Заверши реєстрацію»
  if (!data) return { account: null, new_user: { name: user.user_metadata.full_name ?? "", email } };

  const { id, role, name, phone, city, shelter } = data;
  const photo_url = data.photo_url ?? null;
  const account: Account = {
    id, role, name, phone, city, email,
    photo_url,
    // Посилання на фото Google передає під час входу
    avatar_url: photo_url ?? user.user_metadata.avatar_url ?? null,
    address: shelter?.address ?? null,
    description: shelter?.description ?? null,
    shelter_status: shelter?.status ?? null,
  };
  return { account, new_user: null };
}

/** Записує рядок в accounts, а для притулку ще й у shelters. */
async function createAccount(id: string, { address, ...account }: Profile) {
  const { error } = await db().from("accounts").insert({ id, ...account });
  if (error?.code === "23505") throw new HttpError(409, "Реєстрацію вже завершено");
  if (error) throw error;

  if (account.role === "shelter") {
    // pending: на сайті притулок з'явиться, коли його затвердить адмін
    const { error } = await db().from("shelters").insert({ id, address, status: "pending" });
    if (error) {
      // Прибираємо половину даних, щоб можна було спробувати ще раз
      await db().from("accounts").delete().eq("id", id);
      throw error;
    }
  }
}

/** Вхід через пошту й пароль. */
export async function login(email: string, password: string): Promise<SignInResult> {
  db();
  // Окремий клієнт на кожен вхід, пояснення в config/supabase.ts
  const { data, error } = await createSupabase()!.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "invalid_credentials") throw new HttpError(401, "Неправильна пошта або пароль");
    throw error;
  }
  const { access_token, refresh_token } = data.session;
  return { session: { access_token, refresh_token }, ...(await whoIs(data.user)) };
}

export async function register(email: string, password: string, profile: Profile): Promise<SignInResult> {
  // Пошта й пароль ідуть в auth.users. Пароль Supabase зберігає лише як хеш.
  const { data, error } = await db().auth.admin.createUser({
    email,
    password,
    email_confirm: true, // без листа з підтвердженням
  });
  if (error) {
    if (error.code === "email_exists") throw new HttpError(409, "Акаунт із такою поштою вже є");
    if (error.code === "weak_password") throw new HttpError(400, "Пароль надто простий, придумай складніший");
    if (error.code === "validation_failed") throw new HttpError(400, "Перевір пошту й пароль");
    throw error;
  }

  try {
    await createAccount(data.user.id, profile);
  } catch (err) {
    // Щось не записалося: звільняємо пошту, щоб людина могла зареєструватися ще раз
    await db().auth.admin.deleteUser(data.user.id);
    throw err;
  }
  return login(email, password);
}

/** «Заверши реєстрацію» після першого входу через Google. */
export async function completeRegistration(user: User, profile: Profile): Promise<Who> {
  await createAccount(user.id, profile);
  return whoIs(user);
}

/** Хто робить запит. Supabase перевіряє, чи токен справжній і чи не застарів. */
export async function getUserByToken(token: string): Promise<{ user: User; who: Who }> {
  const { data, error } = await db().auth.getUser(token);
  if (error) {
    // Supabase тимчасово недоступний, токен тут ні до чого
    if (isAuthRetryableFetchError(error)) throw error;
    throw new HttpError(401, "Увійди ще раз");
  }
  return { user: data.user, who: await whoIs(data.user) };
}

/** Токен доступу живе годину. Цей запит міняє refresh_token на нову пару токенів. */
export async function refresh(refresh_token: string): Promise<Session> {
  db();
  const { data, error } = await createSupabase()!.auth.refreshSession({ refresh_token });
  if (error && isAuthRetryableFetchError(error)) throw error;
  if (error || !data.session) throw new HttpError(401, "Увійди ще раз");
  return { access_token: data.session.access_token, refresh_token: data.session.refresh_token };
}
