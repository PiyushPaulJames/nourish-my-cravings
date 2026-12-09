import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { profileSchema, recipeSchema } from "./recipe-schema";
import type { Json } from "@/integrations/supabase/types";

export const getProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("profiles").select("*").eq("user_id", context.userId).maybeSingle();
    if (error) throw new Error("Could not load your profile");
    if (!data) return null;
    const arr = (v: Json) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
    return {
      name: data.name, age_range: data.age_range, gender: data.gender,
      cuisines: arr(data.cuisines), liked_foods: data.liked_foods,
      allergies: arr(data.allergies), allergies_other: data.allergies_other,
      goals: arr(data.goals), goals_other: data.goals_other,
      skill_level: data.skill_level === "Intermediate" ? ("Intermediate" as const) : ("Beginner" as const),
    };
  });

export const saveProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => profileSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("profiles")
      .upsert({ ...data, user_id: context.userId, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    if (error) throw new Error("Could not save your profile");
    return { ok: true };
  });

export const generateRecipe = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ mood: z.string().max(200) }).parse(d))
  .handler(async ({ context, data }) => {
    const { generateRecipeForProfile } = await import("./recipes.server");
    const { data: p, error } = await context.supabase.from("profiles").select("*").eq("user_id", context.userId).maybeSingle();
    if (error || !p) return { recipe: null, error: "Please fill in your profile first." };
    return generateRecipeForProfile(p, data.mood);
  });

export const saveRecipe = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => recipeSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("recipes")
      .insert({ ...data, user_id: context.userId })
      .select("id")
      .single();
    if (error) throw new Error("Could not save the recipe");
    return { id: row.id };
  });

export const listRecipes = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("recipes")
      .select("id, title, description, prep_minutes, cook_minutes, created_at")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error("Could not load your recipes");
    return data;
  });

export const getRecipe = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase.from("recipes").select("*").eq("id", data.id).maybeSingle();
    if (error) throw new Error("Could not load the recipe");
    if (!row) return null;
    const parsed = recipeSchema.safeParse(row);
    return parsed.success ? { id: row.id, created_at: row.created_at, ...parsed.data } : null;
  });

export const deleteRecipe = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("recipes").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete the recipe");
    return { ok: true };
  });
