import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChipSelect } from "@/components/ChipSelect";
import { profileQuery } from "@/lib/queries";
import { saveProfile } from "@/lib/recipes.functions";
import { AGE_RANGES, ALLERGIES, CUISINES, GENDERS, GOALS, SKILLS, type ProfileInput } from "@/lib/recipe-schema";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/profile")({
  loader: ({ context }) => context.queryClient.ensureQueryData(profileQuery()),
  head: () => ({
    meta: [
      { title: "Your food profile — Nourish" },
      { name: "description", content: "Your tastes, allergies and health goals." },
      { property: "og:title", content: "Your food profile — Nourish" },
      { property: "og:description", content: "Your tastes, allergies and health goals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
  errorComponent: () => <p>Couldn't load your profile. Please refresh.</p>,
  notFoundComponent: () => <p>Not found.</p>,
});

const empty: ProfileInput = { name: null, age_range: null, gender: null, cuisines: [], liked_foods: null, allergies: [], allergies_other: null, goals: [], goals_other: null, skill_level: "Beginner" };

function Pills({ options, value, onChange, label }: { options: readonly string[]; value: string | null; onChange: (v: string | null) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(value === o ? null : o)}
          className={cn("min-h-11 rounded-full border px-4 text-sm font-medium", value === o ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card hover:bg-secondary")}>
          {o}
        </button>
      ))}
    </div>
  );
}

function Field({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 rounded-2xl border bg-card p-5">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function ProfilePage() {
  const { data } = useSuspenseQuery(profileQuery());
  const isNew = !data;
  const [f, setF] = useState<ProfileInput>(data ?? empty);
  const set = <K extends keyof ProfileInput>(k: K, v: ProfileInput[K]) => setF((p) => ({ ...p, [k]: v }));
  const txt = (v: string) => (v.trim() ? v : null);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const save = useServerFn(saveProfile);
  const m = useMutation({
    mutationFn: () => save({ data: f }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profile saved");
      void navigate({ to: "/generate" });
    },
    onError: () => toast.error("Couldn't save your profile. Please try again."),
  });

  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
      <div>
        <h1 className="text-3xl font-bold">{isNew ? "Let's get to know you" : "Your food profile"}</h1>
        <p className="mt-1 text-muted-foreground">Only allergies matter most — everything else is optional and takes a minute.</p>
      </div>

      <Field title="Allergies" hint="We will never use these.">
        <ChipSelect label="Allergies" options={ALLERGIES} value={f.allergies} onChange={(v) => set("allergies", v)} />
        <Input className="h-12" placeholder="Anything else? e.g. mango, kiwi" value={f.allergies_other ?? ""} onChange={(e) => set("allergies_other", txt(e.target.value))} aria-label="Other allergies" />
      </Field>

      <Field title="Goals & deficiencies">
        <ChipSelect label="Goals" options={GOALS} value={f.goals} onChange={(v) => set("goals", v)} />
        <Input className="h-12" placeholder="Anything else? e.g. heart health" value={f.goals_other ?? ""} onChange={(e) => set("goals_other", txt(e.target.value))} aria-label="Other goals" />
      </Field>

      <Field title="Cuisines you enjoy">
        <ChipSelect label="Cuisines" options={CUISINES} value={f.cuisines} onChange={(v) => set("cuisines", v)} />
      </Field>

      <Field title="Foods you like">
        <Input className="h-12" placeholder="e.g. chickpeas, spinach, mushrooms" value={f.liked_foods ?? ""} onChange={(e) => set("liked_foods", txt(e.target.value))} aria-label="Foods you like" />
      </Field>

      <Field title="Cooking skill">
        <Pills label="Cooking skill" options={SKILLS} value={f.skill_level} onChange={(v) => set("skill_level", v === "Intermediate" ? "Intermediate" : "Beginner")} />
      </Field>

      <Field title="About you" hint="Optional">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" className="h-12" value={f.name ?? ""} onChange={(e) => set("name", txt(e.target.value))} />
        </div>
        <p className="text-sm font-medium">Age range</p>
        <Pills label="Age range" options={AGE_RANGES} value={f.age_range} onChange={(v) => set("age_range", v)} />
        <p className="text-sm font-medium">Gender</p>
        <Pills label="Gender" options={GENDERS} value={f.gender} onChange={(v) => set("gender", v)} />
      </Field>

      <Button type="submit" size="lg" disabled={m.isPending} className="sticky bottom-20 h-14 w-full rounded-2xl text-lg shadow-soft sm:bottom-4">
        {m.isPending ? "Saving…" : isNew ? "Save and continue" : "Save profile"}
      </Button>
    </form>
  );
}
