import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import type { Database } from "@/integrations/supabase/types";
import { findAllergens, recipeJsonSchema, recipeSchema, type Recipe } from "./recipe-schema";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function describeProfile(p: ProfileRow, mood: string) {
  const allergies = [...list(p.allergies), p.allergies_other].filter(Boolean).join(", ") || "none";
  const goals = [...list(p.goals), p.goals_other].filter(Boolean).join(", ") || "general healthy eating";
  return [
    `Cuisines they like: ${list(p.cuisines).join(", ") || "any"}`,
    `Foods they like: ${p.liked_foods || "not specified"}`,
    `ALLERGIES (must never appear in any form): ${allergies}`,
    `Health goals / deficiencies: ${goals}`,
    `Cooking skill: ${p.skill_level}`,
    p.age_range ? `Age range: ${p.age_range}` : "",
    p.gender ? `Gender: ${p.gender}` : "",
    `In the mood for: ${mood.trim() || "anything healthy"}`,
  ].filter(Boolean).join("\n");
}

const INSTRUCTIONS = `You are a friendly home-cooking nutrition guide. Create ONE healthy, realistic home recipe for this person.
Rules:
- Never use any allergen ingredient, derivative, or hidden source (e.g. ghee/paneer for dairy, maida/soy sauce for gluten). Pick safe swaps.
- health_reason: 1–2 plain-language sentences tied directly to their goals.
- Match their skill level: Beginner = few steps, common tools, simple techniques.
- Steps in plain language, one action per step.
- shopping_list: items they likely need to buy; skip pantry basics (salt, pepper, water, oil, common spices, sugar).
- Quantities in common kitchen units.
- youtube_search_query: a short query to find a similar recipe video.
- No macros, no meal plans.`;

async function askModel(profileText: string, avoid: string[]): Promise<Recipe> {
  const extra = avoid.length ? `\nYour previous attempt included forbidden items (${avoid.join(", ")}). Do not use them.` : "";
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions: INSTRUCTIONS,
    input: profileText + extra,
    text: { format: { type: "json_schema", name: "recipe", schema: recipeJsonSchema, strict: true } },
  });
  let text = "";
  for await (const ev of stream) {
    if (ev.type === "response.output_text.delta") text += ev.delta;
  }
  return recipeSchema.parse(JSON.parse(text));
}

export async function generateRecipeForProfile(p: ProfileRow, mood: string): Promise<{ recipe: Recipe | null; error: string | null }> {
  const profileText = describeProfile(p, mood);
  const allergies = list(p.allergies);
  try {
    let avoid: string[] = [];
    for (let attempt = 0; attempt < 2; attempt++) {
      const recipe = await askModel(profileText, avoid);
      avoid = findAllergens(recipe, allergies, p.allergies_other);
      if (avoid.length === 0) return { recipe, error: null };
    }
    return { recipe: null, error: "We couldn't make a recipe that safely avoids your allergies. Try a different mood." };
  } catch (e) {
    if (e instanceof GatewayError) {
      console.error("Recipe generation failed", e.code, e.ids);
      if (e.code === "payment_required" || e.httpStatus === 402) return { recipe: null, error: "AI credits have run out. Please try again later." };
      if (e.httpStatus === 429) return { recipe: null, error: "Too many requests right now. Please wait a moment and try again." };
    } else console.error("Recipe generation failed", e);
    return { recipe: null, error: "Something went wrong making your recipe. Please try again." };
  }
}
