# Daily Word Categories

A mobile-first dark word-category game inspired by the selected **Neon Quiet** design direction.

## Local setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Supabase setup

This session does not expose a Supabase MCP tool, so the project includes migrations and functions ready to apply:

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
supabase functions deploy generate-daily-puzzle --no-verify-jwt
supabase secrets set OPENAI_API_KEY=<your-openai-key>
supabase secrets set SUPABASE_URL=<your-supabase-url>
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
```

Then run the cron SQL in `supabase/migrations/202605250002_daily_cron.sql` from the Supabase SQL editor after replacing the placeholders.

Tables:

- `puzzles`: one row per puzzle date, with 16 words and 4 category objects.
- `userprogress`: one solved record per user and puzzle date.

RLS:

- Anyone can read `puzzles`.
- Only service-role/server contexts can write `puzzles`.
- Authenticated users can read, insert, and update only their own `userprogress` rows.
