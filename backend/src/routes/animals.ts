import { Router } from "express";
import { HttpError, parseId, parseUuid } from "../middleware/errors.js";
import { getAnimal, listAnimals } from "../services/animals.js";

export const animalsRouter = Router();

// GET /api/animals?species=1&shelter=<id притулку>&sex=0&children=true&search=мур
animalsRouter.get("/", async (req, res) => {
  const { species, shelter, sex, children, search } = req.query;
  res.json(
    await listAnimals({
      species: species ? parseId(species) : undefined,
      shelter: shelter ? parseUuid(shelter) : undefined,
      sex: sex === "0" ? 0 : sex === "1" ? 1 : undefined,
      children: children === "true",
      search: typeof search === "string" ? search.trim() : undefined,
    }),
  );
});

// GET /api/animals/5
animalsRouter.get("/:id", async (req, res) => {
  const animal = await getAnimal(parseId(req.params.id));
  if (!animal) throw new HttpError(404, "Тварину не знайдено");
  res.json(animal);
});
