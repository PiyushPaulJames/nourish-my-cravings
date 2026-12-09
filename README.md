# Nourish My Cravings

Healthy Recipe Generator — short technical prompt (for Lovable)

Build a simple, mobile-first web app (React + Tailwind, Supabase auth and database).

Auth: email/password or magic link. Logged-in users only.

Profile (one form, editable later), stored in profiles:

name (optional)

age range, gender (optional)

preferred cuisines (multi-select: Indian, North Indian, South Indian, Chinese, Italian, Mexican, Mediterranean, Continental)

liked foods (tags or free text)

allergies (multi-select + free text: dairy, gluten, nuts, shellfish, eggs, soy, etc.)

deficiencies / goals (multi-select + free text: iron, vitamin D, B12, protein, weight loss, muscle gain, diabetes-friendly)

skill level: Beginner | Intermediate

Generate screen:

Prefill from saved profile; optional one-line “what are you in the mood for?”

Button: Generate Healthy Recipe

Call an LLM with the profile + mood. Return structured JSON only:

title, short description

health_reason (1–2 sentences tied to their goals; never use allergy ingredients)

prep_minutes, cook_minutes, servings

ingredients: [{name, quantity}]

steps: string[]

shopping_list: string[] (skip basic pantry items)

youtube_search_query

Show the recipe clearly. Link YouTube as https://www.youtube.com/results?search_query= + encoded query (open in new tab). No YouTube API key required.

Actions: Save, Regenerate, Start over.

Data (Supabase, RLS: user can only read/write own rows):

profiles: user_id (pk, fk auth.users), fields above as text/jsonb, timestamps

recipes: id, user_id, all generated fields as columns or jsonb, created_at

Pages: Login/Signup → Profile (first time) → Generate → My Recipes (list saved, reopen full recipe).

Rules: plain language, large buttons, one primary action per screen. Never include an allergen. Explain why the recipe fits the user. No meal plans, macros, social, payments, or native apps in v1.

UX: under 2 minutes from profile to first recipe. Loading state while generating. Empty states on My Recipes.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/dc861f0a-94a9-4d6c-b128-3418bc55aac2).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
