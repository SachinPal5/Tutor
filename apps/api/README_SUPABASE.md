Supabase setup for the API
=========================

This file explains how to configure Supabase credentials locally and verify connectivity.

1) Obtain credentials from Supabase Dashboard
   - Database connection string (Session mode): Project → Settings → Database → Connection string
   - SUPABASE_URL and Service role key: Project → Settings → API

2) Edit `apps/api/.env`
   - Replace the `DATABASE_URL`, `SUPABASE_URL`, and `SUPABASE_SERVICE_KEY` placeholders with real values.
   - Keep `.env` private; do not commit it.

3) Run verification and diagnostics
   ```powershell
   cd apps/api
   pnpm run check:supabase
   node test-connection.js
   ```

4) If no tables are found
   - Apply migrations in `supabase/migrations/` via Supabase SQL editor or `supabase` CLI.
   - You can also run `pnpm exec node scripts/apply-migrations.js` from `apps/api`.

5) Apply Supabase policies
   - Run all policy SQL files in `supabase/policies/`.
   - Local helper: `pnpm exec node scripts/apply-policies.js` from `apps/api`.

6) Verify policies and triggers
   - Confirm all tables have RLS enabled and policy SQL has been executed.

If you want, paste redacted values (hide passwords/keys) and I'll validate the formats for you.
