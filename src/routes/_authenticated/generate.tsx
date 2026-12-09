import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { ChefHat, Loader2, RotateCcw, Save, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RecipeView } from "@/components/RecipeView";
import { profileQuery } from "@/lib/queries";
import { generateRecipe, saveRecipe } from "@/lib/recipes.functions";
import type { Recipe } from "@/lib/recipe-schema";

export const Route = createFileRoute("/_authenticated/generate")({
  loader: async ({ context }) => {
    const p = await context.queryClient.ensureQueryData(profileQuery());
    if (!p) throw redirect({ to: "/profile" });
  },
  head: () => ({
    meta: [
      { title: "Generate a recipe — Nourish" },
      { name: "description", content: "Get a healthy recipe tailored to you." },
      { property: "og:title", content: "Generate a recipe — Nourish" },
      { property: "og:description", content: "Get a healthy recipe tailored to you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GeneratePage,
  errorComponent: () => <p>Couldn't load this page. Please refresh.</p>,
  notFoundComponent: () => <p>Not found.</p>,
});

function GeneratePage() {
  const { data: profile } = useSuspenseQuery(profileQuery());
  const [mood, setMood] = useState("");
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const gen = useServerFn(generateRecipe);
  const save = useServerFn(saveRecipe);
  const qc = useQueryClient();
  const navigate = useNavigate();

  const g = useMutation({
    mutationFn: () => gen({ data: { mood } }),
    onSuccess: (r) => {
      if (r.error || !r.recipe) toast.error(r.error ?? "Something went wrong.");
      else { setRecipe(r.recipe); setSavedId(null); window.scrollTo({ top: 0 }); }
    },
    onError: () => toast.error("Something went wrong. Please try again."),
  });
  const s = useMutation({
    mutationFn: (r: Recipe) => save({ data: r }),
    onSuccess: async (r) => {
      setSavedId(r.id);
      await qc.invalidateQueries({ queryKey: ["recipes"] });
      toast.success("Saved to My Recipes");
    },
    onError: () => toast.error("Couldn't save. Please try again."),
  });

  if (g.isPending) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center" role="status">
        <div className="flex size-20 items-center justify-center rounded-full bg-secondary"><ChefHat className="size-10 animate-bounce text-primary" /></div>
        <h2 className="text-2xl font-semibold">Cooking up your recipe…</h2>
        <p className="max-w-xs text-muted-foreground">Checking your goals and keeping your allergens out. This takes a few seconds.</p>
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  if (recipe) {
    return (
      <div className="space-y-8">
        <RecipeView recipe={recipe} />
        <div className="sticky bottom-20 flex flex-col gap-3 rounded-2xl bg-background/95 py-2 sm:bottom-4">
          {savedId ? (
            <Button size="lg" className="h-14 rounded-2xl text-lg" onClick={() => void navigate({ to: "/recipes/$id", params: { id: savedId } })}>Saved — view in My Recipes</Button>
          ) : (
            <Button size="lg" className="h-14 rounded-2xl text-lg shadow-soft" disabled={s.isPending} onClick={() => s.mutate(recipe)}>
              <Save className="size-5" /> {s.isPending ? "Saving…" : "Save recipe"}
            </Button>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Button size="lg" variant="outline" className="h-12 rounded-2xl" onClick={() => g.mutate()}><RotateCcw className="size-4" /> Regenerate</Button>
            <Button size="lg" variant="ghost" className="h-12 rounded-2xl" onClick={() => { setRecipe(null); setMood(""); }}>Start over</Button>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) return null;
  const chips = [...profile.allergies, ...(profile.allergies_other ? [profile.allergies_other] : [])];
  return (
    <form className="flex min-h-[65vh] flex-col justify-center gap-6" onSubmit={(e) => { e.preventDefault(); g.mutate(); }}>
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">{profile.name ? `Hi ${profile.name}, what's cooking?` : "What's cooking today?"}</h1>
        <p className="mt-2 text-muted-foreground">
          We'll use your profile{chips.length > 0 && <> and avoid <strong className="text-foreground">{chips.join(", ")}</strong></>}. <Link to="/profile" className="text-primary underline underline-offset-4">Edit</Link>
        </p>
      </div>
      <div className="space-y-2">
        <label htmlFor="mood" className="font-medium">What are you in the mood for? <span className="font-normal text-muted-foreground">(optional)</span></label>
        <Input id="mood" maxLength={200} className="h-14 rounded-2xl text-base" placeholder="e.g. something warm and quick for dinner" value={mood} onChange={(e) => setMood(e.target.value)} />
      </div>
      <Button type="submit" size="lg" className="h-16 rounded-2xl text-lg shadow-soft">
        <Sparkles className="size-5" /> Generate Healthy Recipe
      </Button>
    </form>
  );
}
