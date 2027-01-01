// Замість справжнього backend. Тест каже, що відповідає кожна адреса, і бачить, що сайт надіслав.

/** Відповідь із помилкою, наприклад fail(404, "Тварину не знайдено") */
export const fail = (status: number, error: string) => ({ status, error });
type Failure = ReturnType<typeof fail>;
const isFailure = (answer: unknown): answer is Failure =>
  typeof answer === "object" && answer !== null && "error" in answer && "status" in answer;

// Адреса і відповідь: { "GET /species": [...] }. Функція дає змогу відповідати щоразу інакше.
export type Answers = Record<string, unknown>;
export interface Call { method: string; path: string; body: unknown; token: string | null }

/** Запити, які сайт зробив у цьому тесті. */
export const calls: Call[] = [];
export const callsTo = (name: string) => calls.filter(({ method, path }) => `${method} ${path}` === name);

export function startFakeApi(answers: Answers) {
  calls.length = 0;
  global.fetch = (async (url: string, init: RequestInit = {}) => {
    const method = init.method ?? "GET";
    const path = decodeURIComponent(url.replace("http://localhost:3000/api", ""));
    const body = typeof init.body === "string" ? JSON.parse(init.body) : init.body;
    const token = new Headers(init.headers).get("Authorization");
    calls.push({ method, path, body, token });

    const name = `${method} ${path}`;
    // Забута відповідь - помилка в тесті, тому кажемо про неї прямо
    if (!(name in answers)) throw new Error(`У тесті немає відповіді для ${name}`);
    const value = answers[name];
    const answer = typeof value === "function" ? value(body, token) : value;
    const status = isFailure(answer) ? answer.status : 200;
    return { ok: status < 400, status, json: async () => (isFailure(answer) ? { error: answer.error } : answer) };
  }) as unknown as typeof fetch;
}
