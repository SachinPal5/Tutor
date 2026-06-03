# Web README

This is the Next.js frontend for the Tuition Management System.

## Getting Started

1. Install dependencies from the repository root:

```bash
pnpm install
```

2. Copy the example env file:

```bash
cd apps/web
copy .env.example .env.local
```

3. Set `NEXT_PUBLIC_API_URL` in `apps/web/.env.local`.

## Run Locally

```bash
cd apps/web
pnpm dev
```

## Production Build

```bash
cd apps/web
pnpm build
```

## Key Files

- `app/(public)/study/page.tsx` — public study library page
- `app/(public)/auth/login/page.tsx` — student login page
- `app/(public)/auth/signup/page.tsx` — student signup page
- `app/(public)/staff/login/page.tsx` — staff login page
- `lib/api.ts` — shared Axios wrapper that sends the `auth-token` cookie
- `hooks/useAuth.ts` — client-side auth state and logout
- `middleware.ts` — role-based route protection for Next.js

## Environment Variables

Required variables in `apps/web/.env.local`:

- `NEXT_PUBLIC_API_URL` — backend API base URL, e.g. `http://localhost:4000/api/v1`

Optional variables if future Supabase client-side features are added:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Notes

- Private pages are protected by `apps/web/middleware.ts` using the JWT role claim.
- Public study content uses `/api/v1/materials/public` so frontend and backend share the same material library.
- The `auth-token` cookie is used for API authentication.
