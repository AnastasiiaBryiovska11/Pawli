import { Router } from "express";
import { requireAccount, requireAuth } from "../middleware/auth.js";
import { findMatches } from "../services/match.js";

export const matchRouter = Router();

// GET /api/match - тварини, відсортовані за збігом із людиною, яка ввійшла
matchRouter.get("/", requireAuth, requireAccount, async (_req, res) => {
  res.json(await findMatches(res.locals.account));
});
