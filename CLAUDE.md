# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Tuition Management System — a production web app for a coaching/tuition institute managing students, teachers, classes, courses, attendance, fees, and study materials.

**Stack:** Next.js 14 (App Router) · Node.js + Express · Supabase (PostgreSQL + Auth + Storage)

**Roles:** `admin` (full access) · `teacher` (own classes only) · `student` (enrolled content only)

---

## Monorepo Structure

```
apps/web/    → Next.js frontend
apps/api/    → Node.js/Express backend
packages/shared/  → Shared TypeScript types
supabase/migrations/  → SQL migration files (run in order)
```

The root `package.json` uses **pnpm workspaces**. Always use `pnpm`, not `npm` or `yarn`.

---

## Commands

```bash
# Start both servers
pnpm dev

# API only (port 4000)
cd apps/api && pnpm dev

# Frontend only (port 3000)
cd apps/web && pnpm dev

# Run API tests
cd apps/api && pnpm test

# Run a single test file
cd apps/api && npx jest src/__tests__/students.test.js

# Type check frontend without building
cd apps/web && npx tsc --noEmit

# Build frontend
cd apps/web && pnpm build

# Health check (API must be running)
curl http://localhost:4000/health
```

---

## Architecture Rules

### Database

- **All database schema changes go in `supabase/migrations/`** as numbered SQL files (e.g., `018_add_column.sql`). Never alter tables directly without a migration file.
- **Every table must have RLS enabled.** No exceptions. Check with: `SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public'`
- **Every foreign key column must have an index.** Name pattern: `idx_<table>_<column>`.
- The `update_updated_at_column()` trigger must be applied to every table that has an `updated_at` column.
- The `handle_new_user()` trigger auto-creates a `public.users` row when Supabase Auth creates an account. Do not bypass this.
- **Students table has `school_name`, `board`, `medium` fields** — added in migration 018. Always include these in student create/update forms and APIs. `board` must be one of `CBSE | ICSE | SSC | GSEB | OTHER`.
- **`fee_payments` table links fees to payments** (many-to-many). When recording a payment, always create a `fee_payments` row and update `fees.status` based on total amount paid.
- Attendance uses `upsert` on the `(student_id, class_id, date)` unique constraint — this allows corrections without errors.

### Backend (Node.js API)

- **Layer pattern (strict):** Route → Controller → Service → Supabase query. Never write Supabase queries directly in controllers or routes.
- **Never use the Supabase service key on the frontend.** It lives only in `apps/api/.env`.
- All user inputs must be validated with **Joi** before any database write. Schemas live in `src/schemas/`.
- Use `AppError` from `src/middleware/errorHandler.js` for all expected errors. Do not throw plain `Error` objects from services.
- File uploads go through multer → Supabase Storage. Never store file contents in the database.
- The service key client (`src/lib/supabase.js`) bypasses RLS. Use it carefully — only in admin operations.

### Frontend (Next.js)

- Use `apps/web/lib/supabase/server.ts` for Server Components and Server Actions.
- Use `apps/web/lib/supabase/client.ts` for Client Components.
- Use `apps/web/lib/api.ts` (axios instance) for all calls to the Node.js API. It auto-attaches the JWT.
- Route protection is handled in `apps/web/middleware.ts`. Do not add auth checks inside individual page components.
- `NEXT_PUBLIC_` env vars are safe for the frontend. The service role key must never appear in `apps/web/`.

### Roles

Three roles: `admin`, `teacher`, `student`. Role is stored in `public.users.role`.

- Always fetch role from the database in `requireAuth` — never trust JWT claims alone.
- Use `requireRole('admin')` or `requireRole('admin', 'teacher')` middleware on API routes.
- RLS policies enforce the same role rules at the database layer as a second line of defense.
- **Teacher restriction:** Teachers can only view/act on students and classes they are assigned to. Always verify `teacher_assignments` membership in teacher-accessible service methods before querying data.
- **Admin creates student accounts** via `supabase.auth.admin.createUser()` — the `handle_new_user` trigger then creates the `public.users` row automatically. A welcome email with login credentials is sent via Resend.
- **Bulk fee creation** creates one fee row per active enrolled student in a class. Guard against duplicates by checking if a fee of the same `fee_type` + `due_date` already exists for each student.

### Storage Buckets

| Bucket | Public | Contents |
|---|---|---|
| `public-materials` | Yes | Free PDFs, notes |
| `private-lectures` | No | Paid videos — serve via signed URLs (1 hour expiry) |
| `avatars` | Yes | Profile photos |

---

## Key Conventions

- Paginate every list query. Use `.range(page * limit, (page + 1) * limit - 1)` in Supabase or `LIMIT/OFFSET` in raw SQL.
- Log using `src/lib/logger.js` (Winston). Never use `console.log` in the API.
- Audit sensitive changes (fee status, role changes, payment records) by inserting a row into `public.audit_log`.
- All timestamps are `TIMESTAMPTZ`, not `TIMESTAMP`. Times are stored in UTC.
- UUIDs are used for all primary keys (`gen_random_uuid()`).

---

## Environment Variables

See `docs/PRODUCTION_GUIDE.md §17` for the full list. Critical ones:

- `SUPABASE_SERVICE_KEY` — API only, never frontend
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — frontend only, safe to expose
- `ALLOWED_ORIGINS` — comma-separated list of allowed CORS origins

---

## Reference Documents

| File | Contents |
|------|----------|
| `README.md` | Full DB schema (18 tables), updated API endpoints, role permissions table |
| `docs/PRODUCTION_GUIDE.md` | All 18 migration SQL files, RLS policies, error fixes, deployment, CI/CD |
| `docs/ADMIN_TEACHER_PANEL_GUIDE.md` | Admin/teacher API design, service logic flows, Joi schemas, frontend page layouts |
| `docs/DATABASE_AND_CONNECTION_GUIDE.md` | Auth flow, Supabase key rules, request lifecycle, local setup checklist |
| `docs/STUDENT_EXPERIENCE_GUIDE.md` | Student portal UI/UX, video player, engagement, mobile-first design |
| `docs/SETUP_GUIDE.txt` | Install order, library list with reasons, build phase checklist |
| `docs/FILE_STRUCTURE.md` | Complete file tree (no code) |
