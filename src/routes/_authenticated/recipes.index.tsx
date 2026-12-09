import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BookOpen, ChevronRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { recipesQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/recipes/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(recipesQuery()),
  head: () => ({
    meta: [
      { title: "My Recipes — Nourish" },
      { name: "description", content: "Your saved healthy recipes." },
      { property: "og:title", content: "My Recipes — Nourish" },
      { property: "og:description", content: "Your saved healthy recipes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RecipesPage,
  errorComponent: () => <p>Couldn't load your recipes. Please refresh.</p>,
  notFoundComponent: () => <p>Not found.</p>,
});

function RecipesPage() {
  const { data } = useSuspenseQuery(recipesQuery());
  if (data.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <div className="flex size-20 items-center justify-center rounded-full bg-secondary"><BookOpen className="size-9 text-primary" /></div>
        <h1 className="text-2xl font-bold">No saved recipes yet</h1>
        <p className="max-w-xs text-muted-foreground">Generate a recipe and tap Save — it will show up here.</p>
        <Button asChild size="lg" className="h-14 rounded-2xl px-8 text-lg"><Link to="/generate">Generate a recipe</Link></Button>
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">My Recipes</h1>
      <ul className="space-y-3">
        {data.map((r) => (
          <li key={r.id}>
            <Link to="/recipes/$id" params={{ id: r.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-card p-4 transition-colors hover:bg-secondary">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold">{r.title}</h2>
                {r.description && <p className="line-clamp-2 text-sm text-muted-foreground">{r.description}</p>}
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Clock className="size-3.5" /> {(r.prep_minutes ?? 0) + (r.cook_minutes ?? 0)} min · {new Date(r.created_at).toLocaleDateString()}</p>
              </div>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
