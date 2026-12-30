import { Router } from "express";
import { optionalAuth } from "../middleware/auth.js";
import { HttpError, parseId, parseUuid } from "../middleware/errors.js";
import { getAnimal, listAnimals } from "../services/animals.js";
import { addMatch } from "../services/match.js";

// Каталог відкритий для всіх. Якщо людина ввійшла і пройшла підбір, додаємо відсоток збігу.
export const animalsRouter = Router();
animalsRouter.use(optionalAuth);

// GET /api/animals?species=dog&shelter=<id притулку>&sex=female&children=true&search=мур
animalsRouter.get("/", async (req, res) => {
  const { species, shelter, sex, children, search } = req.query;
  const animals = await listAnimals({
    species: typeof species === "string" ? species : undefined,
    shelter: shelter ? parseUuid(shelter) : undefined,
    sex: sex === "female" || sex === "male" ? sex : undefined,
    children: children === "true",
    search: typeof search === "string" ? search.trim() : undefined,
  });
  res.json(await addMatch(animals, res.locals.who?.account));
});

// GET /api/animals/5
animalsRouter.get("/:id", async (req, res) => {
  const animal = await getAnimal(parseId(req.params.id));
  if (!animal) throw new HttpError(404, "Тварину не знайдено");
  const [result] = await addMatch([animal], res.locals.who?.account);
  res.json(result);
});
