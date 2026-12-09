import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { z } from "zod";
import { Leaf, ShieldCheck, Sparkles } from "lucide-react";
import { lovable } from "@/integrations/lovable-client";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ error: z.string().optional(), error_description: z.string().optional() }),
  beforeLoad: ({ context, search }) => {
    if (context.session && !search.error) throw redirect({ to: "/generate" });
  },
  head: () => ({
    meta: [
      { title: "Nourish — Healthy recipes made for you" },
      { name: "description", content: "Tell us your tastes, allergies and goals. Get a healthy recipe in under 2 minutes." },
      { property: "og:title", content: "Nourish — Healthy recipes made for you" },
      { property: "og:description", content: "Tell us your tastes, allergies and goals. Get a healthy recipe in under 2 minutes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  const search = Route.useSearch();
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const opts = { callbackURL: "/generate", errorCallbackURL: "/", locale: "en" };

  const after = (res: { error?: unknown }) => {
    if (res.error) setErr("Sign-in didn't finish. Please try again.");
    else void router.invalidate();
  };

  return (
    <main className="bg-hero min-h-screen px-5 py-10">
      <div className="mx-auto flex max-w-md flex-col gap-8">
        <div className="flex items-center gap-2 text-primary">
          <Leaf className="size-7" />
          <span className="font-display text-2xl font-bold">Nourish</span>
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">A healthy recipe, made for <em className="text-accent not-italic">you</em>.</h1>
          <p className="text-lg text-muted-foreground">Tell us what you like, what you can't eat and what you're working towards. Get a recipe that fits — in under two minutes.</p>
        </div>
        <ul className="space-y-3 text-base">
          <li className="flex gap-3"><ShieldCheck className="size-6 shrink-0 text-primary" /> Never includes your allergens</li>
          <li className="flex gap-3"><Sparkles className="size-6 shrink-0 text-primary" /> Explains why it suits your goals</li>
        </ul>

        {(search.error || err) && (
          <div role="alert" className="rounded-xl border border-destructive/40 bg-card p-4 text-sm">
            <p className="font-medium">Sign-in did not complete.</p>
            {search.error_description && <p className="mt-1 text-muted-foreground">{search.error_description}</p>}
            {err && <p className="mt-1 text-muted-foreground">{err}</p>}
          </div>
        )}

        <div className="flex flex-col gap-3">
          <Button size="lg" className="h-14 rounded-2xl text-lg shadow-soft" onClick={() => void lovable.auth.signUp(opts).then(after)}>
            Create account
          </Button>
          <Button size="lg" variant="outline" className="h-14 rounded-2xl text-lg" onClick={() => void lovable.auth.signIn(opts).then(after)}>
            Sign in
          </Button>
        </div>
      </div>
    </main>
  );
}
