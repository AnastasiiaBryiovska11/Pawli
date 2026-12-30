import { app } from "./app.js";
import { supabase } from "./config/supabase.js";

const port = Number(process.env.PORT ?? 3000);

app.listen(port, () => {
  console.log(`API: http://localhost:${port}/api/health`);
  console.log(supabase ? "Дані: Supabase" : "Дані: демо (ключі Supabase не задано)");
});
