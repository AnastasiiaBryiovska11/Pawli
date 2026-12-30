import { Router } from "express";
import { HttpError, parseUuid } from "../middleware/errors.js";
import { getShelter, listShelters } from "../services/shelters.js";

export const sheltersRouter = Router();

// GET /api/shelters
sheltersRouter.get("/", async (_req, res) => {
  res.json(await listShelters());
});

// GET /api/shelters/<id>
sheltersRouter.get("/:id", async (req, res) => {
  const shelter = await getShelter(parseUuid(req.params.id));
  if (!shelter) throw new HttpError(404, "Притулок не знайдено");
  res.json(shelter);
});
