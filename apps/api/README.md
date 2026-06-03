# API README

This is the backend service for the Tuition Management System.

## Getting Started

1. Install dependencies from the repository root:

```bash
pnpm install
```

2. Copy the example env file:

```bash
cd apps/api
copy .env.example .env
```

3. Set your database and Supabase service credentials in `apps/api/.env`.

## Run Locally

```bash
cd apps/api
pnpm dev
```

## Tests

```bash
cd apps/api
pnpm test
```

## Key Files

- `src/app.js` — Express app entrypoint
- `src/routes/index.js` — routes registry (/api/v1)
- `src/routes/materials.routes.js` — public and authenticated materials routes
- `src/controllers/materials.controller.js` — controller logic for materials
- `src/services/materials.service.js` — material business rules and DB access
- `src/middleware/requireAuth.js` — JWT auth and role-based guard
- `src/middleware/errorHandler.js` — global error handling

## Environment Variables

Required variables in `apps/api/.env`:

- `PORT` — API port (> 4000)
- `DATABASE_URL` — PostgreSQL connection string
- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_SERVICE_KEY` — Supabase service role key
- `JWT_SECRET` — secret used to verify auth token signatures
- `UPLOAD_DIR` — local upload directory for material assets
- `ALLOWED_ORIGINS` — comma-separated allowed origins for CORS

## Notes

- Use the Supabase service role key only on the backend.
- The API is mounted under `/api/v1`.
- `GET /api/v1/materials/public` returns public study materials.
- Authenticated routes are protected by role middleware.
