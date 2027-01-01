// Звіти про адаптацію: хто, коли і що може надіслати.
import request from "supertest";
import { app } from "../../backend/src/app";
import { brokenTables, files, FILES_URL, resetDb, type Row, tables } from "./helpers/fakeSupabase";
import { addAnimal, addApplication, addShelter, addUser, get, type Person, post } from "./helpers/testData";

let shelter: Person;
let user: Person;
let application: Row;
beforeEach(() => {
  resetDb();
  shelter = addShelter();
  user = addUser();
  application = addApplication(user, addAnimal(shelter), 5);
});

const report = { mood: "4", description: "Спить на дивані" };
const send = (data: Row = {}, who = user) => post(`/account/applications/${application.id}/reports`, { ...report, ...data }, who);

/** Форма з файлом, як її надсилає браузер. */
const sendPhoto = (content: Buffer, name: string) =>
  request(app).post(`/api/account/applications/${application.id}/reports`)
    .set("Authorization", `Bearer ${user.token}`)
    .field(report)
    .attach("photo", content, name);

test("звіт зберігається, його бачать людина і власник, а власник отримує сповіщення", async () => {
  const response = await send();
  expect(response.status).toBe(201);
  expect(response.body.reports).toMatchObject([{ mood: 4, description: "Спить на дивані", photo_url: null }]);
  expect((await get(`/account/requests/${application.id}`, shelter)).body.reports).toHaveLength(1);
  expect(tables.notifications).toMatchObject([{ account_id: shelter.id, type: "new_report" }]);
});

test("звітів може бути кілька, найновіший перший", async () => {
  await send({ description: "Перший" });
  const { body } = await send({ description: "Другий" });
  expect(body.reports.map((r: Row) => r.description)).toEqual(["Другий", "Перший"]);
});

test.each([1, 2, 3, 4, 6, 7])("поки статус запиту %i, а не «Усиновлено», - 409", async (status_id) => {
  application.status_id = status_id;
  expect((await send()).status).toBe(409);
  expect(tables.adaptation_reports).toHaveLength(0);
});

test("до чужого запиту звіт додати не можна: ні іншій людині, ні притулку - 404", async () => {
  expect((await send({}, addUser())).status).toBe(404);
  expect((await send({}, shelter)).status).toBe(404);
});

test.each([["настрій 0", { mood: "0" }], ["настрій 6", { mood: "6" }], ["без настрою", { mood: undefined }], ["без тексту", { description: " " }]])(
  "%s - 400",
  async (_name, data) => {
    expect((await send(data)).status).toBe(400);
  },
);

describe("фото", () => {
  test("файл потрапляє у сховище, а посилання у звіт", async () => {
    const response = await sendPhoto(Buffer.from("фото"), "cat.jpg");
    expect(response.status).toBe(201);
    const [path] = [...files.keys()];
    expect(path).toMatch(new RegExp(`^reports/${application.id}/.+\\.jpg$`));
    expect(response.body.reports[0].photo_url).toBe(FILES_URL + path);
  });

  test("не той формат або понад 10 МБ - 400 з поясненням", async () => {
    const text = await sendPhoto(Buffer.from("текст"), "file.txt");
    expect([text.status, text.body.error]).toEqual([400, "Фото має бути у форматі JPG, PNG або WebP"]);
    const big = await sendPhoto(Buffer.alloc(10 * 1024 * 1024 + 1), "big.jpg");
    expect([big.status, big.body.error]).toEqual([400, "Фото завелике, вибери файл до 10 МБ"]);
    expect(files.size).toBe(0);
  });

  test("звіт не записався в базу: зайвого файлу не лишається", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    brokenTables.add("adaptation_reports");
    expect((await sendPhoto(Buffer.from("фото"), "cat.jpg")).status).toBe(500);
    expect(files.size).toBe(0);
    log.mockRestore();
  });
});

test("збій сповіщення не заважає зберегти звіт", async () => {
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  brokenTables.add("notifications");
  expect((await send()).status).toBe(201);
  log.mockRestore();
});
