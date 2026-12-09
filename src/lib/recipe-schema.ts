import { z } from "zod";

export const CUISINES = ["Indian", "North Indian", "South Indian", "Chinese", "Italian", "Mexican", "Mediterranean", "Continental"] as const;
export const ALLERGIES = ["Dairy", "Gluten", "Nuts", "Peanuts", "Shellfish", "Fish", "Eggs", "Soy", "Sesame"] as const;
export const GOALS = ["Iron", "Vitamin D", "B12", "Protein", "Weight loss", "Muscle gain", "Diabetes-friendly"] as const;
export const AGE_RANGES = ["Under 18", "18–24", "25–34", "35–44", "45–54", "55–64", "65+"] as const;
export const GENDERS = ["Female", "Male", "Non-binary", "Prefer not to say"] as const;
export const SKILLS = ["Beginner", "Intermediate"] as const;

export const profileSchema = z.object({
  name: z.string().max(80).nullable(),
  age_range: z.string().max(20).nullable(),
  gender: z.string().max(40).nullable(),
  cuisines: z.array(z.string().max(40)).max(20),
  liked_foods: z.string().max(500).nullable(),
  allergies: z.array(z.string().max(40)).max(20),
  allergies_other: z.string().max(300).nullable(),
  goals: z.array(z.string().max(40)).max(20),
  goals_other: z.string().max(300).nullable(),
  skill_level: z.enum(SKILLS),
});
export type ProfileInput = z.infer<typeof profileSchema>;

export const recipeSchema = z.object({
  title: z.string(),
  description: z.string(),
  health_reason: z.string(),
  prep_minutes: z.number().int(),
  cook_minutes: z.number().int(),
  servings: z.number().int(),
  ingredients: z.array(z.object({ name: z.string(), quantity: z.string() })),
  steps: z.array(z.string()),
  shopping_list: z.array(z.string()),
  youtube_search_query: z.string(),
});
export type Recipe = z.infer<typeof recipeSchema>;

export const recipeJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "description", "health_reason", "prep_minutes", "cook_minutes", "servings", "ingredients", "steps", "shopping_list", "youtube_search_query"],
  properties: {
    title: { type: "string" },
    description: { type: "string" },
    health_reason: { type: "string" },
    prep_minutes: { type: "integer" },
    cook_minutes: { type: "integer" },
    servings: { type: "integer" },
    ingredients: {
      type: "array",
      items: { type: "object", additionalProperties: false, required: ["name", "quantity"], properties: { name: { type: "string" }, quantity: { type: "string" } } },
    },
    steps: { type: "array", items: { type: "string" } },
    shopping_list: { type: "array", items: { type: "string" } },
    youtube_search_query: { type: "string" },
  },
} as const;

/** Words that reveal a known allergen in an ingredient name. */
const ALLERGEN_WORDS: Record<string, string[]> = {
  dairy: ["milk", "cheese", "butter", "cream", "yogurt", "yoghurt", "curd", "ghee", "paneer", "whey", "casein", "khoya", "malai", "dahi", "lassi"],
  gluten: ["wheat", "flour", "maida", "atta", "barley", "rye", "semolina", "sooji", "suji", "rava", "bread", "pasta", "spaghetti", "noodle", "couscous", "seitan", "soy sauce", "tortilla", "bulgur"],
  nuts: ["almond", "cashew", "walnut", "pistachio", "hazelnut", "pecan", "macadamia", "brazil nut", "pine nut", "peanut"],
  peanuts: ["peanut", "groundnut"],
  shellfish: ["shrimp", "prawn", "crab", "lobster", "scallop", "clam", "mussel", "oyster", "squid"],
  fish: ["fish", "salmon", "tuna", "cod", "sardine", "anchovy", "mackerel", "tilapia"],
  eggs: ["egg", "mayonnaise", "mayo"],
  soy: ["soy", "tofu", "edamame", "tempeh", "miso"],
  sesame: ["sesame", "tahini", "til"],
};
// Plant "milks" and similar that are not dairy.
const SAFE_PHRASES = ["coconut milk", "almond milk", "oat milk", "soy milk", "coconut cream", "cocoa butter", "peanut butter", "nutmeg", "butternut", "eggplant"];

function allergenTerms(allergies: string[], other: string | null): string[] {
  const terms = new Set<string>();
  for (const a of allergies) {
    const key = a.toLowerCase();
    terms.add(key.replace(/s$/, ""));
    for (const w of ALLERGEN_WORDS[key] ?? []) terms.add(w);
  }
  for (const part of (other ?? "").split(/[,;\n]/)) {
    const t = part.trim().toLowerCase();
    if (t.length >= 3) terms.add(t);
  }
  return [...terms];
}

/** Returns the allergen terms found in a recipe's ingredients and shopping list. */
export function findAllergens(recipe: Pick<Recipe, "ingredients" | "shopping_list">, allergies: string[], other: string | null): string[] {
  const terms = allergenTerms(allergies, other);
  const texts = [...recipe.ingredients.map((i) => i.name), ...recipe.shopping_list].map((t) => t.toLowerCase());
  const hits = new Set<string>();
  for (const raw of texts) {
    let text = ` ${raw} `;
    for (const safe of SAFE_PHRASES) {
      // A safe phrase only stays safe if its own base word is not an allergen.
      const base = safe.split(" ")[0] ?? "";
      if (!terms.some((t) => base.includes(t))) text = text.split(safe).join(" ");
    }
    for (const term of terms) {
      const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
      if (re.test(text)) hits.add(term);
    }
  }
  return [...hits];
}

export function youtubeUrl(query: string) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}
