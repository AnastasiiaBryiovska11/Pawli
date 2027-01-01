import { Router } from "express";
import { HttpError, parseUuid } from "../middleware/errors.js";
import { getUser } from "../services/users.js";

export const usersRouter = Router();

// GET /api/users/<id>
usersRouter.get("/:id", async (req, res) => {
  const user = await getUser(parseUuid(req.params.id));
  if (!user) throw new HttpError(404, "Людину не знайдено");
  res.json(user);
});
