import { supabase } from "../config/supabase.js";
import { species as demoSpecies } from "../data/demo.js";
import type { Species } from "../types.js";

export async function listSpecies(): Promise<Species[]> {
  if (!supabase) return demoSpecies;
  const { data, error } = await supabase.from("species").select("id, name").order("id");
  if (error) throw error;
  return data;
}
