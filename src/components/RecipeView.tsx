import { Clock, ExternalLink, Heart, ShoppingBasket, Users } from "lucide-react";
import { youtubeUrl, type Recipe } from "@/lib/recipe-schema";

export function RecipeView({ recipe }: { recipe: Recipe }) {
  return (
    <article className="space-y-6">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{recipe.title}</h1>
        <p className="text-lg text-muted-foreground">{recipe.description}</p>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5"><Clock className="size-4" /> Prep {recipe.prep_minutes} min · Cook {recipe.cook_minutes} min</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5"><Users className="size-4" /> Serves {recipe.servings}</span>
        </div>
      </header>

      <section className="rounded-2xl border border-primary/20 bg-secondary p-5">
        <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-secondary-foreground"><Heart className="size-5" /> Why this suits you</h2>
        <p className="text-secondary-foreground">{recipe.health_reason}</p>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Ingredients</h2>
        <ul className="divide-y divide-border rounded-2xl border bg-card">
          {recipe.ingredients.map((i, n) => (
            <li key={n} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 px-4 py-3">
              <span className="min-w-0">{i.name}</span>
              <span className="shrink-0 text-muted-foreground">{i.quantity}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Steps</h2>
        <ol className="space-y-3">
          {recipe.steps.map((s, n) => (
            <li key={n} className="flex gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">{n + 1}</span>
              <p className="min-w-0 pt-1 text-base leading-relaxed">{s}</p>
            </li>
          ))}
        </ol>
      </section>

      {recipe.shopping_list.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold"><ShoppingBasket className="size-5" /> Shopping list</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {recipe.shopping_list.map((s, n) => (
              <li key={n} className="rounded-xl bg-muted px-4 py-2.5">{s}</li>
            ))}
          </ul>
        </section>
      )}

      <a
        href={youtubeUrl(recipe.youtube_search_query)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 font-medium text-primary underline underline-offset-4"
      >
        Watch similar recipes on YouTube <ExternalLink className="size-4" />
      </a>
    </article>
  );
}
