import { Router } from "express";
import { listSpecies } from "../services/species.js";

export const speciesRouter = Router();

// GET /api/species
speciesRouter.get("/", async (_req, res) => {
  res.json(await listSpecies());
});
