// Сповіщення для дзвіночка.
import { insertRow, resetDb, type Row } from "./helpers/fakeSupabase";
import { addAnimal, addApplication, addShelter, addUser, get, type Person, put } from "./helpers/testData";

let shelter: Person;
let application: Row;
beforeEach(() => {
  resetDb();
  shelter = addShelter();
  application = addApplication(addUser({ name: "Марта" }), addAnimal(shelter));
});
const add = () => insertRow("notifications", { account_id: shelter.id, application_id: application.id, type: "new_request" });

test("приходять разом з іменем людини й тварини, найновіші перші", async () => {
  const first = add();
  const second = add();
  const { body } = await get("/account/notifications", shelter);
  expect(body.map((n: Row) => n.id)).toEqual([second.id, first.id]);
  expect(body[0]).toMatchObject({
    type: "new_request", is_read: false, status: null,
    application: { id: application.id, user: { name: "Марта" }, animal: { name: "Барні" } },
  });
});

test("прочитати можна одне або всі", async () => {
  const [first, second, third] = [add(), add(), add()];
  await put(`/account/notifications/${second.id}/read`, {}, shelter);
  expect([first, second, third].map((n) => n.is_read)).toEqual([false, true, false]);
  const { body } = await put("/account/notifications/read", {}, shelter);
  expect(body.every((n: Row) => n.is_read)).toBe(true);
});

test("не більше 30 останніх", async () => {
  for (let i = 0; i < 31; i++) add();
  expect((await get("/account/notifications", shelter)).body).toHaveLength(30);
});
