CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY,
  name text,
  age_range text,
  gender text,
  cuisines jsonb NOT NULL DEFAULT '[]',
  liked_foods text,
  allergies jsonb NOT NULL DEFAULT '[]',
  allergies_other text,
  goals jsonb NOT NULL DEFAULT '[]',
  goals_other text,
  skill_level text NOT NULL DEFAULT 'Beginner',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile select" ON public.profiles FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "own profile delete" ON public.profiles FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE TABLE public.recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  health_reason text,
  prep_minutes int,
  cook_minutes int,
  servings int,
  ingredients jsonb NOT NULL DEFAULT '[]',
  steps jsonb NOT NULL DEFAULT '[]',
  shopping_list jsonb NOT NULL DEFAULT '[]',
  youtube_search_query text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX recipes_user_created_idx ON public.recipes (user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recipes TO authenticated;
GRANT ALL ON public.recipes TO service_role;
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own recipes select" ON public.recipes FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "own recipes insert" ON public.recipes FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "own recipes update" ON public.recipes FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "own recipes delete" ON public.recipes FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);