import { Router } from "express";
import { optionalAuth } from "../middleware/auth.js";
import { HttpError, parseId, parseUuid } from "../middleware/errors.js";
import { getAnimal, listAnimals, listCities } from "../services/animals.js";
import { addMatch } from "../services/match.js";

// Каталог відкритий для всіх. Якщо людина ввійшла і пройшла підбір, додаємо відсоток збігу.
export const animalsRouter = Router();
animalsRouter.use(optionalAuth);

/** Кілька значень одного фільтра приходять через кому: "dog,cat" стає ["dog", "cat"] */
const toList = (value: unknown) => (typeof value === "string" && value ? value.split(",") : undefined);

// GET /api/animals?species=dog,cat&shelter=<id притулку>&sex=female&city=Львів&children=true&search=мур
animalsRouter.get("/", async (req, res) => {
  const { species, shelter, sex, city, children, search } = req.query;
  const animals = await listAnimals({
    species: toList(species),
    shelter: shelter ? parseUuid(shelter) : undefined,
    sex: toList(sex),
    city: typeof city === "string" ? city : undefined,
    children: children === "true",
    search: typeof search === "string" ? search.trim() : undefined,
  });
  res.json(await addMatch(animals, res.locals.who?.account));
});

// GET /api/animals/cities. Стоїть перед "/:id", інакше Express прийняв би слово cities за номер тварини
animalsRouter.get("/cities", async (_req, res) => {
  res.json(await listCities());
});

// GET /api/animals/5
animalsRouter.get("/:id", async (req, res) => {
  const animal = await getAnimal(parseId(req.params.id));
  if (!animal) throw new HttpError(404, "Тварину не знайдено");
  const [result] = await addMatch([animal], res.locals.who?.account);
  res.json(result);
});
