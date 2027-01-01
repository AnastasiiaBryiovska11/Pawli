// Запити до backend: токен, його заміна і тексти помилок.
import { apiGet, getSession, saveSession } from "../../frontend/src/api/client";
import { calls, callsTo, fail, startFakeApi } from "./helpers/fakeApi";

const old = { access_token: "old", refresh_token: "r1" };
const fresh = { access_token: "new", refresh_token: "r2" };
/** Сторінка, яка приймає лише новий токен. */
const needsFresh = (_body: unknown, token: string | null) => (token === "Bearer new" ? ["дані"] : fail(401, "Увійди ще раз"));

test("гість надсилає запит без токена, а хто ввійшов - із токеном", async () => {
  startFakeApi({ "GET /animals": [] });
  await apiGet("/animals");
  saveSession(old);
  await apiGet("/animals");
  expect(calls.map((c) => c.token)).toEqual([null, "Bearer old"]);
});

test("застарілий токен міняється сам, навіть для кількох запитів одразу - один раз", async () => {
  saveSession(old);
  startFakeApi({ "GET /a": needsFresh, "GET /b": needsFresh, "POST /auth/refresh": fresh });
  expect(await Promise.all([apiGet("/a"), apiGet("/b")])).toEqual([["дані"], ["дані"]]);
  expect(callsTo("POST /auth/refresh")).toHaveLength(1);
  expect(getSession()).toEqual(fresh);
});

test("токен замінити не можна: вхід забуто, каталог відкрито як для гостя", async () => {
  saveSession(old);
  startFakeApi({
    "GET /animals": (_body: unknown, token: string | null) => (token ? fail(401, "Увійди ще раз") : ["Мурка"]),
    "POST /auth/refresh": fail(401, "Увійди ще раз"),
  });
  expect(await apiGet("/animals")).toEqual(["Мурка"]);
  expect(getSession()).toBeNull();
});

test("текст помилки приходить від backend", async () => {
  startFakeApi({ "GET /animals/9": fail(404, "Тварину не знайдено") });
  await expect(apiGet("/animals/9")).rejects.toThrow("Тварину не знайдено");
});

// Відома помилка. test.failing означає: «зараз цей тест не проходить».
// Коли код виправлять, Jest сам скаже прибрати слово failing.
test.failing("backend не запущено: людина бачить пояснення українською", async () => {
  // Так браузер повідомляє, що сервера немає
  global.fetch = () => Promise.reject(new TypeError("Failed to fetch"));
  await expect(apiGet("/animals")).rejects.toThrow("Сервер не відповідає");
});
