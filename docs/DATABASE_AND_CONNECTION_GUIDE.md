# Database Setup & Frontend ↔ Backend Connection Guide

> This file explains exactly how Supabase is set up, how the Node.js backend connects to it, and how the Next.js frontend talks to the backend. Read this before writing any code.

---

## Part 1 — Supabase Database Setup (Step by Step)

### What Supabase Actually Is

Supabase is not just a database. It gives you four things in one place:

```
Supabase
├── PostgreSQL Database    → stores all your data (students, fees, attendance, etc.)
├── Auth                  → handles login, signup, JWT tokens
├── Storage               → stores files (PDFs, videos, images)
└── Auto-generated API    → a REST API Supabase creates automatically from your tables
                            (you will NOT use this directly — your Node.js API does)
```

Your Node.js backend talks to the Supabase database using the official JavaScript client library. It does NOT use the auto-generated Supabase REST API directly — it uses the JavaScript SDK which runs SQL queries behind the scenes.

---

### Step 1.1 — Create the Supabase Project

1. Go to **supabase.com** and sign in
2. Click **New Project**
3. Fill in:
   - **Name:** `tuition-system`
   - **Database Password:** Generate a strong one (save it — you will need it for direct DB access)
   - **Region:** Choose closest to your users (`ap-south-1` for India)
4. Click **Create new project**
5. Wait 2–3 minutes. The project initialises in the background.

---

### Step 1.2 — Find Your Keys

Once the project is ready, go to:

**Settings → API**

You will see three things. Copy all three and keep them safe:

```
Project URL         →  https://abcdefghij.supabase.co
                       (this is your database address)

anon / public key   →  eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
                       (safe to use in the browser / frontend)
                       (this key respects Row Level Security)

service_role key    →  eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
                       (NEVER use this in the frontend)
                       (this key BYPASSES all security — full database access)
                       (only goes in your Node.js backend .env file)
```

**The difference between anon key and service_role key:**

```
anon key         → like a regular employee badge
                   can only see what the security policy allows
                   safe to expose in browser code

service_role key → like a master key to the entire building
                   bypasses all security rules (RLS)
                   if someone gets this key, they own your database
                   ONLY goes in Node.js backend, never in browser
```

---

### Step 1.3 — Run Database Migrations

Go to your Supabase dashboard → **SQL Editor** → **New Query**

Run each migration file from `supabase/migrations/` in numbered order.

**Important rules:**
- Run 001 first, then 002, then 003... never skip or reorder
- If a migration fails, fix the error before running the next one
- Never edit a migration file after you have already run it
- For new changes, create a new migration file (018, 019, etc.)

**How to run a migration:**
1. Open the SQL Editor in Supabase
2. Paste the contents of the migration file
3. Click **Run**
4. You should see "Success. No rows returned" — that means it worked
5. If you see an error, read the error message carefully

**After running all migrations, verify the tables were created:**

```sql
-- Paste this in SQL Editor to see all your tables
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

You should see 13 tables listed:
```
admissions
attendance
audit_log
class_enrollments
classes
course_enrollments
courses
fee_payments
fees
lectures
materials
payments
students
teacher_assignments
teachers
users
```

---

### Step 1.4 — Verify Row Level Security Is ON

After running migrations, confirm RLS is enabled on every table:

```sql
-- Run this in SQL Editor
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
```

Every row in the `rowsecurity` column must show `true`.

If any table shows `false`, run this:

```sql
ALTER TABLE public.that_table_name ENABLE ROW LEVEL SECURITY;
```

---

### Step 1.5 — Run RLS Policy Files

After enabling RLS, go to **SQL Editor** and run each file from `supabase/policies/` in order.

Without these policies, RLS is enabled but there are no rules — which means **nobody can read or write anything**. The policies define who is allowed to do what.

**Verify policies were created:**

```sql
-- Shows all policies on all tables
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, cmd;
```

---

### Step 1.6 — Run the Seed File (Optional — Development Only)

The `supabase/seed.sql` file adds sample data (1 admin, 2 teachers, 5 students, 2 classes) so you can test without entering data manually.

**Only run seed.sql in development — never in production.**

```sql
-- Run this only in your development Supabase project
-- Never run on production
```

---

### Step 1.7 — Set Up Storage Buckets

Go to **Storage → Buckets → New Bucket**

Create these three buckets:

**Bucket 1:**
```
Name:      public-materials
Public:    YES (toggle on)
```

**Bucket 2:**
```
Name:      private-lectures
Public:    NO (toggle off)
```

**Bucket 3:**
```
Name:      avatars
Public:    YES (toggle on)
```

Then go to **Storage → Policies** and run the storage policy SQL from `PRODUCTION_GUIDE.md Section 6`.

---

### Step 1.8 — Configure Auth Settings

Go to **Authentication → Settings**

```
Site URL:          http://localhost:3000
                   (change to your real domain in production)

Redirect URLs:     http://localhost:3000/auth/callback
                   (add your production URL too when deploying)

Email confirmations:  OFF for development
                      ON for production

JWT expiry:           3600 (1 hour)
```

---

## Part 2 — How the Backend (Node.js) Connects to Supabase

### The Connection Flow

```
Node.js API
    │
    │  Uses @supabase/supabase-js (the SDK)
    │  with the SERVICE ROLE KEY
    │
    ▼
Supabase Database (PostgreSQL)
    │
    │  Returns data rows / errors
    │
    ▼
Node.js API processes the result
    │
    ▼
Sends JSON response to the frontend
```

### Why the Backend Uses the Service Role Key

The backend uses the service role key because:

1. The backend has already verified who the user is (via `requireAuth` middleware)
2. The backend applies its own business rules (only admin can create fees, only teacher can mark attendance for their class)
3. The backend logs everything to the audit log
4. After all these checks, it is safe to bypass RLS and query the database directly

Think of it this way:
- **RLS** is a security guard at the database door
- The **service role key** is a VIP pass that skips the security guard
- The **Node.js backend** is the responsible manager who checks credentials themselves before using the VIP pass

### The Supabase Client in Node.js

**File: `apps/api/src/lib/supabase.js`**

```
How it works:
1. This file creates ONE Supabase client when the server starts
2. Node.js caches this file — so the client is created only once
3. Every controller and service imports this same client
4. The client holds the connection to Supabase
5. Every database query goes through this client
```

**The client is created with:**
- `SUPABASE_URL` — where to connect (your project URL)
- `SUPABASE_SERVICE_KEY` — authenticates the backend as a trusted server

**What the client lets you do:**
```
supabase.from('students').select('*')          → reads data
supabase.from('students').insert({...})        → creates data
supabase.from('students').update({...})        → updates data
supabase.from('students').delete()             → deletes data
supabase.auth.getUser(token)                   → verifies a user's JWT token
supabase.storage.from('bucket').upload(...)    → uploads a file
supabase.storage.from('bucket').createSignedUrl(...)  → gets a temporary file URL
```

### How Auth Verification Works in the Backend

When a user logs in from the frontend, Supabase Auth gives them a **JWT token**.

Every API request from the frontend sends this token:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

The backend (`requireAuth` middleware) verifies this token:

```
Step 1: Extract the token from the Authorization header
Step 2: Call supabase.auth.getUser(token)
           → Supabase verifies the token signature
           → Returns the user's ID if valid
           → Returns an error if expired or tampered
Step 3: Use the user ID to fetch the user's row from public.users table
           → Gets their role (admin / teacher / student)
           → Checks if is_active is true
Step 4: Attach user info to req.user
           → Controllers can now use req.user.id and req.user.role
Step 5: Call next() to continue to the controller
```

**Why fetch role from the database instead of trusting the JWT?**

The JWT contains some user data, but:
- A user's role can change after they log in (admin demotes them)
- The JWT won't update until the next login
- Always fetch the current role from the database to be certain

---

## Part 3 — How the Frontend (Next.js) Connects to the Backend

### The Three-Layer Connection

```
BROWSER (User's computer)
    │
    │  Next.js page renders
    │  User clicks something or page loads data
    │
    ▼
NEXT.JS FRONTEND (Vercel / localhost:3000)
    │
    │  Two types of connections happen:
    │
    ├── 1. Supabase Auth directly (for login/signup only)
    │       Uses: @supabase/supabase-js with ANON KEY
    │       Goes to: Supabase Auth servers
    │
    └── 2. Your Node.js API (for all data)
            Uses: axios with JWT in Authorization header
            Goes to: localhost:4000 (dev) or railway.app (production)
                │
                ▼
            NODE.JS API (Railway / localhost:4000)
                │
                │  Validates the request
                │  Queries Supabase database
                │
                ▼
            SUPABASE DATABASE
```

### Rule: What Goes Where

```
Login / Signup / Logout         → Directly to Supabase Auth (NOT through your API)
Getting/Creating/Updating data  → Through your Node.js API (NOT directly to Supabase)
File upload                     → Through your Node.js API (API then uploads to Storage)
```

**Why not call Supabase directly from the frontend for data?**

You could — Supabase allows it with the anon key and RLS. But using your own API gives you:
- Custom business logic (e.g., "when a student enrolls, automatically create a fee record")
- Audit logging (track every change)
- Better error messages
- Rate limiting
- The ability to change your database without changing your frontend

---

### The Axios Instance (Frontend API Client)

**File: `apps/web/lib/api.ts`**

This file creates a pre-configured axios instance. You import this instead of `fetch` or plain `axios` everywhere.

```
What it does automatically:
1. Sets the base URL to your Node.js API
   (http://localhost:4000/api/v1 in development)
   (https://your-api.railway.app/api/v1 in production)

2. Sets a 30-second timeout — if the API doesn't respond, fail gracefully

3. Before every request (interceptor):
   → Gets the current Supabase session
   → Extracts the JWT access token
   → Adds it to the Authorization header automatically
   → You never have to add the token manually

4. After every response (interceptor):
   → If the API returns 401 (Unauthorized):
     → Logs the user out of Supabase
     → Redirects to the login page
   → You never have to handle this manually in each component
```

**How to use it in a component:**

```
import api from '@/lib/api'

// GET request — fetch list of students
const response = await api.get('/students')
const students = response.data

// POST request — create a student
const response = await api.post('/students', {
  full_name: 'Ravi Patel',
  email: 'ravi@example.com',
  phone: '9876543210'
})

// PUT request — update a fee
const response = await api.put(`/fees/${feeId}`, { status: 'paid' })

// DELETE request
await api.delete(`/materials/${materialId}`)
```

The JWT is attached automatically. You do not write `Authorization: Bearer ...` anywhere in your components.

---

### The Supabase Clients in Next.js

There are TWO Supabase clients in the frontend. This confuses many beginners.

**Client 1: `lib/supabase/client.ts` — for the Browser**

```
Used in:   Client Components (files with 'use client' at the top)
           Custom hooks (useAuth, useStudents, etc.)
           Event handlers (onClick, onSubmit)

Used for:  Supabase Auth operations (login, logout, get session)
           Listening to auth state changes
           Real-time subscriptions (optional)

NOT used for:  Fetching application data (use api.ts for that)
```

**Client 2: `lib/supabase/server.ts` — for the Server**

```
Used in:   Server Components (the default in App Router)
           Server Actions (form actions)
           Route Handlers (app/api/ files)
           middleware.ts

Used for:  Reading the user's session on the server
           Checking authentication before rendering a page
           The auth callback route handler

NOT used for:  Fetching application data (use api.ts for that)
               Anything in a Client Component
```

**Why two clients?**

```
Browser client:
  → Reads/writes cookies in the browser
  → Keeps the session alive
  → Can listen for auth changes in real time

Server client:
  → Reads cookies from the HTTP request headers
  → Can set cookies in the HTTP response
  → Used in server-side code where the browser doesn't exist
```

---

### The Auth Flow — Complete Picture

**Signup:**

```
1. User fills out signup form in Next.js
2. Form calls Supabase Auth directly (browser client):
     supabase.auth.signUp({ email, password, options: { data: { full_name, role } } })
3. Supabase creates a row in auth.users
4. The database trigger (handle_new_user) automatically creates a row in public.users
5. Supabase sends a confirmation email (if enabled)
6. User is redirected to /auth/verify-email
7. User clicks the link in the email
8. Email link sends the user to /auth/callback?code=xxxxx
9. The callback route handler exchanges the code for a session
10. User is redirected to /dashboard
```

**Login:**

```
1. User fills out login form
2. Form calls Supabase Auth directly:
     supabase.auth.signInWithPassword({ email, password })
3. Supabase verifies credentials
4. Supabase returns a session object containing:
     - access_token  (JWT, valid for 1 hour)
     - refresh_token (used to get a new access_token silently)
     - user object
5. @supabase/ssr automatically stores the session in a cookie
6. Next.js middleware reads this cookie on every page request
7. User is redirected to /dashboard
```

**Every subsequent page request:**

```
1. Browser requests a page (e.g., /admin/students)
2. Next.js middleware.ts runs BEFORE the page renders
3. Middleware creates a server-side Supabase client
4. Middleware calls supabase.auth.getUser()
     → Reads the session cookie
     → If token expired, tries to refresh it automatically
5. If user is not logged in → redirect to /auth/login
6. If logged in, middleware fetches their role from public.users
7. If role doesn't match the route → redirect to /dashboard
8. Page renders
```

**Every API call to Node.js:**

```
1. Component calls api.get('/students')  (using the axios instance)
2. The axios request interceptor runs:
     → Calls supabase.auth.getSession()
     → Gets the access_token from the current session
     → Adds header: Authorization: Bearer <access_token>
3. Request goes to Node.js API at localhost:4000/api/v1/students
4. requireAuth middleware runs:
     → Extracts the token from the Authorization header
     → Calls supabase.auth.getUser(token) to verify it
     → Fetches the user's role from public.users
     → Attaches user to req.user
5. requireRole middleware checks if the user's role is allowed
6. Controller runs and calls the service
7. Service queries Supabase database
8. Response goes back to the component
```

---

## Part 4 — Environment Variables and Which Key Goes Where

```
┌─────────────────────────────────────────────────────────────────┐
│                    SUPABASE KEYS                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SUPABASE_URL              → Both frontend AND backend          │
│                              It's just an address, not a secret │
│                                                                 │
│  NEXT_PUBLIC_SUPABASE_URL  → Frontend .env.local               │
│  SUPABASE_URL              → Backend .env                      │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ANON KEY (public)         → Frontend ONLY                      │
│                              Prefix: NEXT_PUBLIC_               │
│                              Used by: @supabase/ssr for Auth    │
│                              Respects RLS                       │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SERVICE ROLE KEY (secret) → Backend ONLY                       │
│                              NO NEXT_PUBLIC_ prefix             │
│                              Used by: Node.js Supabase client   │
│                              BYPASSES RLS                       │
│                              NEVER in frontend code             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**If you ever see `NEXT_PUBLIC_SUPABASE_SERVICE_KEY` in any tutorial — that tutorial is wrong. Stop following it.**

---

## Part 5 — Request and Response Flow (Real Example)

**Scenario:** Admin opens the Students page. The page loads a list of all students.

```
Step 1  Browser loads /admin/students

Step 2  Next.js middleware.ts runs
        → Reads session cookie
        → Verifies user is logged in
        → Fetches role from public.users
        → Role is 'admin' → allowed to access /admin/ routes
        → Page render continues

Step 3  The page component runs on the SERVER (Server Component)
        → Calls api.get('/students?page=0&limit=20')
           Wait — api.ts is a browser axios instance.
           For server components, we call the API differently.
           Option A: Use fetch() with the JWT from the server session
           Option B: Query Supabase directly from the server component
                     using the server supabase client (acceptable for reads)

Step 4  Let's say the page uses a client component that fetches data:
        The <StudentList /> component has 'use client'
        It calls api.get('/students?page=0&limit=20') inside a useEffect or
        using a custom hook like useStudents()

Step 5  The axios request interceptor attaches the JWT:
        GET /api/v1/students?page=0&limit=20
        Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

Step 6  Request arrives at Node.js API on port 4000

Step 7  requireRole('admin') middleware runs:
        → requireAuth extracts the token
        → Calls supabase.auth.getUser(token)
        → Supabase confirms: valid token, user ID = abc-123
        → Fetches public.users where id = abc-123
        → role = 'admin', is_active = true
        → Attaches to req.user
        → requireRole checks: 'admin' is in the allowed list → pass

Step 8  students.controller.js handles the request:
        → Reads page and limit from req.query
        → Calls students.service.listStudents({ page: 0, limit: 20 })

Step 9  students.service.js runs the database query:
        → Uses the service role Supabase client
        → Queries: SELECT * FROM students JOIN users ON ...
                   WHERE students.is_active = true
                   LIMIT 20 OFFSET 0
        → Supabase returns 20 student rows

Step 10 Controller sends the response:
        HTTP 200
        {
          "data": [ { id, full_name, email, roll_number, ... }, ... ],
          "total": 47,
          "page": 0,
          "limit": 20
        }

Step 11 Back in the browser, axios receives the response
        The component updates state with the student data
        React re-renders the table showing 20 students

Step 12 User clicks "Next Page"
        Step 4–11 repeats with page=1
```

---

## Part 6 — Local Development Setup Checklist

Run through this every time you set up a new development machine.

```
[ ] Node.js 18+ installed         (node --version)
[ ] pnpm installed                 (pnpm --version)
[ ] Git installed                  (git --version)

[ ] Supabase project created
[ ] All migration SQL files run (001 through 017)
[ ] All policy SQL files run
[ ] Storage buckets created (public-materials, private-lectures, avatars)
[ ] Auth settings configured (site URL, redirect URL)

[ ] apps/api/.env file created with:
      NODE_ENV=development
      PORT=4000
      SUPABASE_URL=
      SUPABASE_SERVICE_KEY=
      ALLOWED_ORIGINS=http://localhost:3000

[ ] apps/web/.env.local file created with:
      NEXT_PUBLIC_SUPABASE_URL=
      NEXT_PUBLIC_SUPABASE_ANON_KEY=
      NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
      NEXT_PUBLIC_SITE_URL=http://localhost:3000

[ ] pnpm install run from root directory
[ ] API starts without errors (cd apps/api && npm run dev)
[ ] Frontend starts without errors (cd apps/web && npm run dev)
[ ] curl http://localhost:4000/health returns { "status": "ok" }
[ ] http://localhost:3000 loads in browser without errors
```

---

## Part 7 — How to Test the Connection Is Working

**Test 1 — Backend can reach Supabase:**

```bash
# Start the API
cd apps/api && npm run dev

# Hit the health endpoint
curl http://localhost:4000/health

# Expected:
# { "status": "ok", "timestamp": "...", "env": "development" }
```

**Test 2 — Auth signup creates a user:**

```bash
# Call the signup endpoint
curl -X POST http://localhost:4000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{ "email": "test@example.com", "password": "Test@123456", "full_name": "Test User" }'

# Expected:
# { "message": "Signup successful. Please check your email." }

# Then check in Supabase dashboard:
# Authentication → Users → should see test@example.com
# Table Editor → users → should see a row for test@example.com (created by trigger)
```

**Test 3 — Frontend can log in:**

```
1. Open http://localhost:3000/auth/login
2. Enter the email and password you created in Test 2
3. You should be redirected to /dashboard
4. Open browser DevTools → Application → Cookies
5. You should see a cookie named sb-<project-ref>-auth-token
6. This cookie contains the JWT session
```

**Test 4 — Frontend API calls work:**

```
1. Log in as admin
2. Open browser DevTools → Network tab
3. Navigate to /admin/students
4. Look for a request to localhost:4000/api/v1/students
5. Click on it and check:
   - Request Headers: should have Authorization: Bearer eyJ...
   - Response: should have { data: [...], total: ... }
   - Status: 200
```

**Test 5 — Role protection works:**

```
1. Create a student account
2. Log in as the student
3. Try to visit http://localhost:3000/admin/students
4. You should be redirected to /dashboard (not see the admin page)

Also test the API directly:
5. Get the student's JWT token (from browser cookies)
6. curl http://localhost:4000/api/v1/students \
     -H "Authorization: Bearer <student-jwt>"
7. Expected: { "error": "Access denied. Required role: admin" }
```

---

## Part 8 — Common Connection Errors and Fixes

**Error: `Invalid API key`**
```
Cause:    Wrong Supabase key in your .env file
Fix:      Go to Supabase → Settings → API → copy the keys again
          Make sure there are no extra spaces in the .env file
```

**Error: `Failed to fetch` in the browser**
```
Cause:    Frontend cannot reach the Node.js API
Fix 1:    Make sure the API is running (cd apps/api && npm run dev)
Fix 2:    Check NEXT_PUBLIC_API_URL in .env.local is http://localhost:4000/api/v1
Fix 3:    Check the terminal running the API for error messages
```

**Error: `CORS error` in the browser**
```
Cause:    ALLOWED_ORIGINS in the API .env does not include the frontend URL
Fix:      In apps/api/.env, set ALLOWED_ORIGINS=http://localhost:3000
          Restart the API after changing .env
```

**Error: `JWT expired` from the API**
```
Cause:    The user's session token is older than 1 hour
Fix:      The @supabase/ssr package refreshes tokens automatically
          If this still happens, check your auth callback route is correct
          and that cookies are being set properly
```

**Error: `User profile not found` from requireAuth**
```
Cause:    The handle_new_user trigger did not run when the user signed up
          So there is a row in auth.users but not in public.users
Fix:      Run this in Supabase SQL Editor:
          INSERT INTO public.users (id, email, full_name, role)
          SELECT id, email, 'Unknown', 'student'
          FROM auth.users
          WHERE id NOT IN (SELECT id FROM public.users);
```

**Error: `new row violates row-level security policy`**
```
Cause:    An RLS policy is blocking the insert/update
Fix 1:    Check that the policy files were run (SELECT * FROM pg_policies)
Fix 2:    Make sure the user has the correct role in public.users
Fix 3:    The backend uses the service role key which bypasses RLS
          If this error comes from the backend, the key might be wrong
```

**Error: `relation "public.students" does not exist`**
```
Cause:    The migration SQL files were not run
Fix:      Go to Supabase SQL Editor and run the migration files
          Start from 001 and run them in order
```
