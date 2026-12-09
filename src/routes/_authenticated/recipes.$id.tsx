import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { RecipeView } from "@/components/RecipeView";
import { recipeQuery } from "@/lib/queries";
import { deleteRecipe } from "@/lib/recipes.functions";

export const Route = createFileRoute("/_authenticated/recipes/$id")({
  loader: async ({ context, params }) => {
    const r = await context.queryClient.ensureQueryData(recipeQuery(params.id));
    if (!r) throw notFound();
    return { title: r.title };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.title} — Nourish` : "Recipe — Nourish" },
      { name: "description", content: "A saved healthy recipe." },
      { property: "og:title", content: loaderData?.title ?? "Recipe" },
      { property: "og:description", content: "A saved healthy recipe." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: RecipePage,
  errorComponent: () => <p>Couldn't load this recipe. Please refresh.</p>,
  notFoundComponent: () => (
    <div className="space-y-4 text-center"><p>This recipe wasn't found.</p><Link to="/recipes" className="text-primary underline">Back to My Recipes</Link></div>
  ),
});

function RecipePage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(recipeQuery(id));
  const del = useServerFn(deleteRecipe);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const m = useMutation({
    mutationFn: () => del({ data: { id } }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["recipes"] });
      qc.removeQueries({ queryKey: ["recipe", id] });
      toast.success("Recipe deleted");
      void navigate({ to: "/recipes" });
    },
    onError: () => toast.error("Couldn't delete. Please try again."),
  });
  if (!data) return null;
  return (
    <div className="space-y-6">
      <Link to="/recipes" className="inline-flex items-center gap-1 text-sm text-muted-foreground"><ArrowLeft className="size-4" /> My Recipes</Link>
      <RecipeView recipe={data} />
      <Button variant="ghost" className="text-destructive" disabled={m.isPending} onClick={() => { if (confirm("Delete this recipe?")) m.mutate(); }}>
        <Trash2 className="size-4" /> Delete recipe
      </Button>
    </div>
  );
}
