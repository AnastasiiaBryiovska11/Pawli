// Навчальна база в пам'яті комп'ютера. Тести беруть її замість backend/src/config/supabase.ts
// (заміну прописано в tests/package.json, moduleNameMapper), тому справжня база в Supabase не змінюється.
//
// Вона має ті самі команди, що й клієнт Supabase: from("animals").select(...).eq(...).
// Код backend не знає про заміну: його запити й перевірки доступу виконуються насправді.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = Record<string, any>;
type DbError = { code: string; message: string };

// ===== Дані =====

/** Таблиці: назва і список рядків. */
export const tables: Record<string, Row[]> = {};
/** Користувачі Supabase Auth. Ключ - id. */
export const users = new Map<string, Row>();
/** Файли в сховищі: шлях і вміст. */
export const files = new Map<string, Buffer>();
/** Назви таблиць, запис у які має закінчитися помилкою. Так перевіряємо, що буде під час збою. */
export const brokenTables = new Set<string>();

// Зв'язки між таблицями: колонка і таблиця, на яку вона вказує
const LINKS: Record<string, Record<string, string>> = {
  shelters: { id: "accounts" },
  animals: { owner_id: "accounts", species_code: "species" },
  animal_photos: { animal_id: "animals" },
  match_answers: { user_id: "accounts" },
  applications: {
    user_id: "accounts", animal_id: "animals", status_id: "application_statuses", cancel_reason_id: "cancel_reasons",
  },
  application_history: { application_id: "applications", status_id: "application_statuses", changed_by: "accounts" },
  adaptation_reports: { application_id: "applications" },
  notifications: { account_id: "accounts", application_id: "applications", status_id: "application_statuses" },
};

// Значення, які база ставить сама (default у SQL)
const DEFAULTS: Record<string, Row> = {
  accounts: { role: "user", phone: null, city: null, photo_url: null },
  shelters: { description: "", status: "pending" },
  animals: { status: "available", transfer_terms: null },
  animal_photos: { is_main: false },
  applications: { status_id: 1, match_percent: null, meeting_at: null, owner_comment: null, cancel_reason_id: null },
  adaptation_reports: { photo_url: null },
  notifications: { is_read: false, status_id: null },
};

const primaryKey = (table: string) =>
  table === "species" ? "code" : table === "match_answers" ? "user_id" : "id";

let nextId = 1;

/** Порожня база з довідниками. Викликаємо перед кожним тестом, щоб тести не залежали один від одного. */
export function resetDb() {
  nextId = 1;
  users.clear();
  files.clear();
  brokenTables.clear();
  for (const table of ["accounts", ...Object.keys(LINKS)]) tables[table] = [];
  tables.species = [
    { code: "dog", name: "Собака" }, { code: "cat", name: "Кіт" },
    { code: "rabbit", name: "Кролик" }, { code: "parrot", name: "Папуга" },
  ];
  tables.application_statuses = [
    "Новий", "На розгляді", "Знайомство призначено", "Схвалено", "Усиновлено", "Відхилено", "Скасовано",
  ].map((name, i) => ({ id: i + 1, name }));
  tables.cancel_reasons = [{ id: 1, name: "Обставини змінилися" }];
}
resetDb();

/** Правила, які в PostgreSQL тримає сама база. Коди помилок справжні. */
function checkRules(table: string, row: Row): DbError | null {
  const others = tables[table].filter((other) => other !== row);
  const key = primaryKey(table);
  if (others.some((other) => other[key] === row[key])) return { code: "23505", message: "такий рядок уже є" };

  for (const [column, target] of Object.entries(LINKS[table] ?? {})) {
    const value = row[column] ?? null;
    if (value !== null && !tables[target].some((other) => other[primaryKey(target)] === value)) {
      return { code: "23503", message: `${table}.${column}: у ${target} немає ${value}` };
    }
  }
  if (table === "applications") {
    const isActive = (a: Row) => a.status_id !== 6 && a.status_id !== 7;
    const same = others.filter((a) => a.animal_id === row.animal_id);
    // one_active_application і one_adoption
    if (isActive(row) && same.some((a) => a.user_id === row.user_id && isActive(a))) {
      return { code: "23505", message: "one_active_application" };
    }
    if (row.status_id === 5 && same.some((a) => a.status_id === 5)) return { code: "23505", message: "one_adoption" };
  }
  if (table === "animal_photos" && row.is_main && others.some((p) => p.animal_id === row.animal_id && p.is_main)) {
    return { code: "23505", message: "one_main_photo" };
  }
  return null;
}

/** Додає рядок у таблицю так, як це зробила б база: з id, датою і значеннями за замовчуванням. */
export function insertRow(table: string, data: Row): Row {
  const now = new Date().toISOString();
  const id = primaryKey(table) === "id" && data.id === undefined ? { id: nextId++ } : {};
  const row = { ...id, created_at: now, changed_at: now, ...DEFAULTS[table], ...data };
  const error = checkRules(table, row);
  if (error) throw error;
  tables[table].push(row);
  return row;
}

// ===== Читання полів: "*, owner:accounts!owner_id!inner(id, name)" =====

interface Field {
  alias: string; // назва у відповіді: owner
  name: string; // колонка або таблиця: accounts
  column?: string; // через яку колонку пов'язано: owner_id
  inner: boolean; // без пари не показувати весь рядок
  fields?: Field[]; // поля пов'язаної таблиці
}

/** Ділить текст за комами, але не чіпає ті, що в дужках. */
function splitFields(text: string): string[] {
  const parts = [""];
  let depth = 0;
  for (const char of text) {
    if (char === "(") depth++;
    if (char === ")") depth--;
    if (char === "," && depth === 0) parts.push("");
    else parts[parts.length - 1] += char;
  }
  return parts.map((part) => part.trim());
}

function parseFields(text: string): Field[] {
  return splitFields(text).map((part) => {
    const [, alias, name, hints, inside] = part.match(/^(?:(\w+):)?(\w+|\*)((?:!\w+)*)(?:\(([\s\S]*)\))?$/)!;
    const list = hints.split("!").filter(Boolean);
    return {
      alias: alias ?? name,
      name,
      column: list.find((hint) => hint !== "inner"),
      inner: list.includes("inner"),
      fields: inside === undefined ? undefined : parseFields(inside),
    };
  });
}

interface Filter { path: string; test: (value: unknown) => boolean }
interface Order { path: string; ascending: boolean }

/** Лише ті умови, що стосуються вкладеної таблиці: "animal.owner_id" для animal стає "owner_id". */
const inside = <T extends { path: string }>(items: T[], alias: string): T[] =>
  items.filter((i) => i.path.startsWith(`${alias}.`)).map((i) => ({ ...i, path: i.path.slice(alias.length + 1) }));

const matches = (row: Row, filters: Filter[]) =>
  filters.every(({ path, test }) => path.includes(".") || test(row[path] ?? null));

function sortRows(rows: Row[], orders: Order[]): Row[] {
  const own = orders.filter(({ path }) => !path.includes("."));
  return [...rows].sort((a, b) => {
    for (const { path, ascending } of own) {
      const diff = a[path] === b[path] ? 0 : a[path] > b[path] ? 1 : -1;
      if (diff !== 0) return ascending ? diff : -diff;
    }
    return 0;
  });
}

/** Знаходить рядки пов'язаної таблиці. many: true, якщо їх може бути кілька. */
function findLinked(table: string, row: Row, { name, column }: Field): { rows: Row[]; many: boolean } {
  const toOne = Object.entries(LINKS[table] ?? {}).filter(([c, t]) => t === name && (!column || c === column));
  const toMany = Object.entries(LINKS[name] ?? {}).filter(([c, t]) => t === table && (!column || c === column));
  // Справжній Supabase теж відмовляє, коли не зрозуміло, який саме зв'язок потрібен
  if (toOne.length + toMany.length !== 1) throw new Error(`Зв'язок ${table} - ${name} неоднозначний або його немає`);

  if (toOne.length === 1) {
    return { rows: tables[name].filter((r) => r[primaryKey(name)] === row[toOne[0][0]]), many: false };
  }
  const link = toMany[0][0];
  const key = primaryKey(table);
  // Якщо зв'язок іде через первинний ключ (shelters.id), рядок лише один
  return { rows: tables[name].filter((r) => r[link] === row[key]), many: link !== primaryKey(name) };
}

/** Складає рядок відповіді. null означає, що рядок не підходить через вкладену умову з inner. */
function build(table: string, row: Row, fields: Field[], filters: Filter[], orders: Order[]): Row | null {
  const result: Row = {};
  for (const field of fields) {
    if (field.name === "*") Object.assign(result, row);
    else if (!field.fields) result[field.alias] = row[field.name] ?? null;
    else {
      const { rows, many } = findLinked(table, row, field);
      const nested = inside(filters, field.alias);
      const nestedOrders = inside(orders, field.alias);
      const found = sortRows(rows.filter((r) => matches(r, nested)), nestedOrders)
        .map((r) => build(field.name, r, field.fields!, nested, nestedOrders))
        .filter((r) => r !== null);
      if (field.inner && found.length === 0) return null;
      result[field.alias] = many ? found : (found[0] ?? null);
    }
  }
  return result;
}

// ===== Запит =====

type Action = { type: "select" | "delete" } | { type: "insert" | "update" | "upsert"; data: Row | Row[] };

/** Запит до однієї таблиці. Як і в Supabase, виконується, коли на нього чекають через await. */
class Query {
  private action: Action = { type: "select" };
  private fields: Field[] | null = null;
  private filters: Filter[] = [];
  private orders: Order[] = [];
  private max = Infinity;
  private one: "single" | "maybeSingle" | null = null;
  private onlyCount = false;

  constructor(private table: string) {}

  select(text = "*", options?: { count?: string; head?: boolean }) {
    this.fields = parseFields(text);
    this.onlyCount = options?.head ?? false;
    return this;
  }
  insert(data: Row | Row[]) { this.action = { type: "insert", data }; return this; }
  update(data: Row) { this.action = { type: "update", data }; return this; }
  upsert(data: Row) { this.action = { type: "upsert", data }; return this; }
  delete() { this.action = { type: "delete" }; return this; }

  private where(path: string, test: Filter["test"]) { this.filters.push({ path, test }); return this; }
  eq(path: string, value: unknown) { return this.where(path, (v) => v !== null && v === value); }
  // У SQL порівняння з null не дає «так», тому такі рядки не проходять
  neq(path: string, value: unknown) { return this.where(path, (v) => v !== null && v !== value); }
  in(path: string, values: unknown[]) { return this.where(path, (v) => values.includes(v)); }
  /** Лише .not("owner_id", "in", "(id1,id2)"): інших варіантів у коді немає. */
  not(path: string, _operator: "in", list: string) {
    const values = list.slice(1, -1).split(",");
    return this.where(path, (v) => v !== null && !values.includes(String(v)));
  }
  /** Лише "name.ilike.%текст%,breed.ilike.%текст%": хоча б одна колонка містить текст. */
  or(text: string) {
    const options = text.split(",").map((option) => option.match(/^(\w+)\.ilike\.%(.*)%$/)!.slice(1));
    this.filters.push({
      path: "",
      test: (row) => options.some(([c, part]) => ((row as Row)[c] ?? "").toLowerCase().includes(part.toLowerCase())),
    });
    return this;
  }
  order(column: string, { ascending = true, referencedTable }: { ascending?: boolean; referencedTable?: string } = {}) {
    this.orders.push({ path: referencedTable ? `${referencedTable}.${column}` : column, ascending });
    return this;
  }
  limit(max: number) { this.max = max; return this; }
  single() { this.one = "single"; return this; }
  maybeSingle() { this.one = "maybeSingle"; return this; }
  // Потрібен лише для типів TypeScript
  overrideTypes() { return this; }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  then<T>(done: (result: { data: any; error: DbError | null; count: number | null }) => T, fail?: (e: unknown) => T) {
    return new Promise((resolve, reject) => {
      try { resolve(this.run()); } catch (e) { reject(e); }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }).then(done as any, fail);
  }

  /** Рядки, яких стосується запит. */
  private find(): Row[] {
    const own = this.filters.filter((f) => f.path !== "");
    const or = this.filters.filter((f) => f.path === "");
    return tables[this.table].filter((row) => matches(row, own) && or.every((f) => f.test(row)));
  }

  /** Змінює таблицю і повертає рядки, яких торкнулася. */
  private change(): Row[] {
    const { table, action } = this;
    if (action.type === "insert") return [action.data].flat().map((data) => insertRow(table, data));
    if (action.type === "upsert") {
      const key = primaryKey(table);
      const data = action.data as Row;
      const old = tables[table].find((row) => row[key] === data[key]);
      return [old ? Object.assign(old, data) : insertRow(table, data)];
    }
    const found = this.find();
    if (action.type === "delete") tables[table] = tables[table].filter((row) => !found.includes(row));
    if (action.type === "update") {
      for (const row of found) {
        const before = { ...row };
        Object.assign(row, action.data);
        const error = checkRules(table, row);
        if (error) { Object.assign(row, before); throw error; }
      }
    }
    return found;
  }

  private run() {
    const fail = (error: DbError) => ({ data: null, error, count: null });
    const isChange = this.action.type !== "select";
    if (isChange && brokenTables.has(this.table)) return fail({ code: "TEST", message: "Навмисний збій" });

    let rows: Row[];
    try {
      rows = this.change();
    } catch (error) {
      if (error instanceof Error) throw error; // помилка в самому тесті, а не відповідь бази
      return fail(error as DbError);
    }
    if (isChange && !this.fields) return { data: null, error: null, count: null };

    const data = sortRows(rows, this.orders)
      .map((row) => build(this.table, row, this.fields!, isChange ? [] : this.filters, this.orders))
      .filter((row) => row !== null)
      .slice(0, this.max);
    if (this.onlyCount) return { data: null, error: null, count: data.length };
    if (!this.one) return { data, error: null, count: null };
    if (data.length > 1 || (data.length === 0 && this.one === "single")) {
      return fail({ code: "PGRST116", message: "Має бути один рядок" });
    }
    return { data: data[0] ?? null, error: null, count: null };
  }
}

// ===== Вхід і файли =====

const authError = (code: string) => ({ data: { user: null, session: null }, error: { code, message: code } });
const ok = <T>(data: T) => ({ data, error: null });
/** Токен у тестах - це слово token і id користувача. */
export const tokenOf = (id: string) => `token-${id}`;
const sessionOf = (id: string) => ({ access_token: tokenOf(id), refresh_token: `refresh-${id}` });

let nextUser = 1;
/** Новий користувач у Supabase Auth. Рядка в accounts у нього ще немає. */
export function addAuthUser(email: string, password = "", user_metadata: Row = {}) {
  const id = `00000000-0000-4000-9000-${String(nextUser++).padStart(12, "0")}`;
  const user = { id, email, password, user_metadata };
  users.set(id, user);
  return user;
}

const auth = {
  async getUser(token: string) {
    const user = users.get(token.replace("token-", ""));
    return user ? ok({ user }) : authError("bad_jwt");
  },
  async signInWithPassword({ email, password }: { email: string; password: string }) {
    const user = [...users.values()].find((u) => u.email === email && u.password === password);
    return user ? ok({ user, session: sessionOf(user.id) }) : authError("invalid_credentials");
  },
  async refreshSession({ refresh_token }: { refresh_token: string }) {
    const user = users.get(refresh_token.replace("refresh-", ""));
    return user ? ok({ user, session: sessionOf(user.id) }) : authError("refresh_token_not_found");
  },
  admin: {
    async getUserById(id: string) {
      const user = users.get(id);
      return user ? ok({ user }) : authError("user_not_found");
    },
    async createUser({ email, password }: { email: string; password: string }) {
      if ([...users.values()].some((u) => u.email === email)) return authError("email_exists");
      return ok({ user: addAuthUser(email, password) });
    },
    async deleteUser(id: string) { users.delete(id); return ok(null); },
  },
};

export const FILES_URL = "http://files.test/animals/";
const storage = {
  from: () => ({
    async upload(path: string, content: Buffer) { files.set(path, content); return ok({ path }); },
    async remove(paths: string[]) { paths.forEach((path) => files.delete(path)); return ok([]); },
    getPublicUrl: (path: string) => ({ data: { publicUrl: FILES_URL + path } }),
  }),
};

export const supabase = { from: (table: string) => new Query(table), auth, storage };
export const createSupabase = () => supabase;
