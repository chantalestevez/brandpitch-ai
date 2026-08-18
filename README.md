# BrandPitch AI

BrandPitch AI helps creators draft personalized brand-outreach pitches, save reusable templates, and track sent emails.

## Stack

- React + Vite
- Supabase Auth, Postgres, Storage, and Edge Functions
- OpenAI-powered pitch generation through the `generate-pitch` Edge Function

## Run locally

1. Install dependencies: `pnpm install`
2. Create `.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Start the app: `pnpm dev`

The `supabase/functions/generate-pitch` function requires an `OPENAI_API_KEY` secret in Supabase. See [MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md) for the remaining integration work.
