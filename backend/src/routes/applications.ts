import { Router } from "express";
import { newApplication } from "../middleware/applicationForm.js";
import { requireAccount, requireAuth } from "../middleware/auth.js";
import { createApplication } from "../services/applications.js";

export const applicationsRouter = Router();

// POST /api/applications - подати запит на усиновлення. Автора беремо з токена, а не з форми
applicationsRouter.post("/", requireAuth, requireAccount, async (req, res) => {
  res.status(201).json(await createApplication(res.locals.account, newApplication(req.body)));
});
