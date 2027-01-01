import cors from "cors";
import express from "express";
import { supabase } from "./config/supabase.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { accountRouter } from "./routes/account.js";
import { adminRouter } from "./routes/admin.js";
import { animalsRouter } from "./routes/animals.js";
import { applicationsRouter } from "./routes/applications.js";
import { authRouter } from "./routes/auth.js";
import { matchRouter } from "./routes/match.js";
import { sheltersRouter } from "./routes/shelters.js";
import { speciesRouter } from "./routes/species.js";
import { usersRouter } from "./routes/users.js";

export const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL ?? "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", data: supabase ? "supabase" : "demo" });
});

app.use("/api/auth", authRouter);
app.use("/api/account", accountRouter);
app.use("/api/admin", adminRouter);
app.use("/api/animals", animalsRouter);
app.use("/api/applications", applicationsRouter);
app.use("/api/match", matchRouter);
app.use("/api/shelters", sheltersRouter);
app.use("/api/species", speciesRouter);
app.use("/api/users", usersRouter);

app.use(notFound);
app.use(errorHandler);
