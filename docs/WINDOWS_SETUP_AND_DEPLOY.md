# Windows Setup & Deployment Guide — KGT Smart Learner

Full steps to copy this project to a Windows machine, connect it to Supabase, run it locally, and deploy to production.

---

## Table of Contents

1. [Prerequisites — Install on Windows](#1-prerequisites)
2. [Copy the Project to Windows](#2-copy-the-project)
3. [Supabase Account Setup](#3-supabase-setup)
4. [Run Migrations in Supabase](#4-run-migrations)
5. [Create Storage Buckets](#5-storage-buckets)
6. [Set Environment Variables](#6-environment-variables)
7. [Install Dependencies & Start Servers](#7-install--run)
8. [First Admin Login](#8-first-admin-login)
9. [Replace Google Form URL](#9-google-form-url)
10. [Deploy Frontend → Vercel](#10-deploy-frontend-vercel)
11. [Deploy API → Railway](#11-deploy-api-railway)
12. [Post-Deploy Configuration](#12-post-deploy-configuration)
13. [Troubleshooting](#13-troubleshooting)

---

## 1. Prerequisites

Install these on your Windows machine before anything else.

### 1.1 Git for Windows
Download from: https://git-scm.com/download/win  
Install with defaults. After install, open **Git Bash** or **PowerShell** and verify:
```powershell
git --version
```

### 1.2 Node.js 20 LTS
Download from: https://nodejs.org (choose the **LTS** version, not "Current")  
Run the installer with defaults. Verify:
```powershell
node --version   # Should show v20.x.x
npm --version
```

### 1.3 pnpm
After Node.js is installed, open PowerShell **as Administrator** and run:
```powershell
npm install -g pnpm
pnpm --version   # Should show 9.x.x or similar
```
If pnpm is blocked by execution policy, run this first:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 1.4 VS Code (Recommended)
Download from: https://code.visualstudio.com  
Useful extensions to install inside VS Code:
- ESLint
- Prettier
- Tailwind CSS IntelliSense
- TypeScript and JavaScript Language Features (built-in)

> **Note:** You do NOT need to install PostgreSQL on Windows. The database runs on Supabase (cloud).

---

## 2. Copy the Project

### Option A — USB / ZIP (Simplest)

On the Linux machine:
```bash
# Exclude node_modules, .next, and uploads to keep the zip small
cd /home/sachin.p/Music
zip -r Tutor.zip Tutor \
  --exclude "*/node_modules/*" \
  --exclude "*/.next/*" \
  --exclude "*/apps/api/uploads/*" \
  --exclude "*/.git/*"
```
Copy `Tutor.zip` to USB or cloud drive, then extract on Windows to `C:\Projects\Tutor`.

### Option B — GitHub (Recommended for ongoing work)

On the Linux machine:
```bash
cd /home/sachin.p/Music/Tutor
git init
git add .
git commit -m "initial commit"
# Create a repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/tutor-app.git
git push -u origin main
```
On Windows:
```powershell
git clone https://github.com/YOUR_USERNAME/tutor-app.git C:\Projects\Tutor
```

### Files NOT to copy (already excluded above)
| Path | Reason |
|------|--------|
| `node_modules/` | Reinstalled via pnpm install |
| `apps/web/.next/` | Rebuilt on first build |
| `apps/api/uploads/` | Local file storage (not needed) |
| `apps/api/.env` | Contains secrets — create fresh on Windows |
| `apps/web/.env.local` | Contains secrets — create fresh on Windows |

---

## 3. Supabase Setup

You need 3 values from your Supabase project dashboard.

### 3.1 Open your Supabase project
Go to https://supabase.com/dashboard and open your project (or create a new one — **Free tier** is sufficient for development).

### 3.2 Get your credentials
Navigate to **Settings → API** and copy:

| Value | Where to find it |
|-------|-----------------|
| **Project URL** | "Project URL" field — looks like `https://abcdefgh.supabase.co` |
| **anon / public key** | Under "Project API Keys" — use the `anon` `public` key |
| **service_role key** | Under "Project API Keys" — use the `service_role` key (keep this secret!) |

### 3.3 Get the PostgreSQL connection string
Navigate to **Settings → Database → Connection string**  
Select **"Session mode"** (port 5432, NOT Transaction pooler port 6543).  
It looks like:
```
postgresql://postgres:[YOUR-PASSWORD]@db.abcdefgh.supabase.co:5432/postgres
```
Copy this — you will need it for `DATABASE_URL`.

> **Note:** Replace `[YOUR-PASSWORD]` with the database password you set when creating the project. If you forgot it, go to Settings → Database → Reset database password.

---

## 4. Run Migrations

All 24 SQL migration files must be run in Supabase to create the tables.

### 4.1 Open the SQL Editor
In Supabase dashboard → **SQL Editor** → **New query**

### 4.2 Run each file in order
Open each file from `supabase/migrations/` in VS Code, copy the SQL, paste into the editor, and click **Run**.

Run them in this exact order:
```
001_enable_extensions.sql
002_create_users.sql
003_create_students.sql
004_create_teachers.sql
005_create_classes.sql
006_create_class_enrollments.sql
007_create_teacher_assignments.sql
008_create_courses.sql
009_create_materials.sql
010_create_lectures.sql
011_create_payments.sql
012_create_course_enrollments.sql
013_create_attendance.sql
014_create_fees.sql
015_create_fee_payments.sql
016_create_admissions.sql
017_create_audit_log.sql
018_add_student_school_fields.sql
019_add_medium_to_classes.sql
020_create_teacher_salaries.sql
021_create_teacher_attendance.sql
022_create_enquiries.sql
023_add_subjects_chapters.sql
```

> **Tip:** If a migration fails with "already exists", you can skip it — the table is already there.

### 4.3 Verify tables were created
In the SQL Editor, run:
```sql
SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
```
You should see ~18-20 table names listed.

---

## 5. Storage Buckets

Create these 3 buckets in Supabase → **Storage** → **New bucket**:

| Bucket Name | Public? | Used For |
|-------------|---------|---------|
| `avatars` | Yes (toggle Public ON) | Profile photos |
| `public-materials` | Yes (toggle Public ON) | Free PDFs, notes |
| `private-lectures` | No (keep Private) | Paid videos — served via signed URLs |

---

## 6. Environment Variables

Create these two files on your Windows machine. They are NOT in the zip/git repo because they contain secrets.

### 6.1 `apps/api/.env`

Create this file at `C:\Projects\Tutor\apps\api\.env`:

```env
NODE_ENV=development
PORT=4000

# Supabase PostgreSQL — get from Settings > Database > Connection String (Session mode)
DATABASE_URL=postgresql://postgres:YOUR_DB_PASSWORD@db.YOUR_PROJECT_ID.supabase.co:5432/postgres

# Supabase JS Client — for Storage and Audit log
SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
SUPABASE_SERVICE_KEY=your_service_role_key_here

# JWT — use any long random string (min 32 chars)
JWT_SECRET=replace-this-with-a-long-random-secret-string-at-least-32-chars
JWT_EXPIRES_IN=7d

# CORS — allow the frontend
ALLOWED_ORIGINS=http://localhost:3000

# Email (optional — for welcome emails when admin creates student accounts)
# Get a free API key at resend.com
RESEND_API_KEY=re_your_resend_api_key
```

### 6.2 `apps/web/.env.local`

Create this file at `C:\Projects\Tutor\apps\web\.env.local`:

```env
# Supabase — frontend uses anon key only (never service_role key here)
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_public_key_here

# Node.js API URL
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1

# Frontend base URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Security rule:** The `service_role` key goes only in `apps/api/.env`. NEVER put it in `apps/web/.env.local`. The `anon` key is safe for the frontend.

---

## 7. Install & Run

Open **PowerShell** (or Windows Terminal), navigate to the project folder, and run:

```powershell
cd C:\Projects\Tutor

# Install all dependencies for monorepo (api + web + shared)
pnpm install

# Start both servers at once
pnpm dev
```

This starts:
- **API** at http://localhost:4000
- **Frontend** at http://localhost:3000

### Verify the API is running
Open a new terminal tab:
```powershell
curl http://localhost:4000/health
# Expected: {"status":"ok"}
```

### Open the app
Open your browser and go to: **http://localhost:3000**

You should see the KGT Smart Learner home page.

### Start servers separately (if needed)
```powershell
# API only
cd apps\api && pnpm dev

# Frontend only (in a separate terminal)
cd apps\web && pnpm dev
```

---

## 8. First Admin Login

The app uses custom JWT auth (not Supabase Auth). You need to create the first admin user directly in the database.

### 8.1 Generate a password hash
In PowerShell:
```powershell
node -e "const b = require('bcryptjs'); b.hash('YourPassword123', 12).then(h => console.log(h));"
```
Copy the output hash.

### 8.2 Insert admin user in Supabase
Go to Supabase → **SQL Editor** → New query, and run:

```sql
INSERT INTO public.users (
  id, full_name, email, password_hash, role, is_active, created_at, updated_at
) VALUES (
  gen_random_uuid(),
  'Admin',
  'admin@kgtsmartlearner.com',
  '$2a$12$PASTE_YOUR_BCRYPT_HASH_HERE',
  'admin',
  true,
  now(),
  now()
);
```

Replace `$2a$12$PASTE_YOUR_BCRYPT_HASH_HERE` with the hash from step 8.1.

### 8.3 Login
Go to **http://localhost:3000/staff/login** and login with:
- Email: `admin@kgtsmartlearner.com`
- Password: `YourPassword123` (whatever you chose)

You will be redirected to the admin dashboard at `/admin/dashboard`.

---

## 9. Google Form URL

All "Apply for Admission" buttons currently point to a placeholder URL. Replace it with your real Google Form.

### Find and replace in VS Code
1. Press `Ctrl + Shift + H` to open Find and Replace
2. Search: `https://forms.gle/your-admission-form`
3. Replace with: `https://forms.gle/YOUR_REAL_FORM_ID`
4. Click **Replace All**

This will update all 6 files at once:
- `apps/web/components/layout/Navbar.tsx`
- `apps/web/components/layout/Footer.tsx`
- `apps/web/app/(public)/page.tsx`
- `apps/web/app/(public)/admissions/page.tsx`
- `apps/web/app/(public)/auth/login/page.tsx`
- `apps/web/app/(public)/auth/signup/page.tsx`

---

## 10. Deploy Frontend → Vercel

Vercel is free and the easiest way to deploy a Next.js app.

### 10.1 Push code to GitHub (if not done already)
```powershell
cd C:\Projects\Tutor
git init
git add .
git commit -m "initial deploy"
git remote add origin https://github.com/YOUR_USERNAME/tutor-app.git
git push -u origin main
```

### 10.2 Import project on Vercel
1. Go to https://vercel.com → New Project
2. Import your GitHub repo
3. Set **Root Directory** to `apps/web`
4. Framework: **Next.js** (auto-detected)
5. Click **Add Environment Variables** and add:

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://YOUR_PROJECT_ID.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your anon key |
| `NEXT_PUBLIC_API_URL` | your Railway API URL (add after step 11) |
| `NEXT_PUBLIC_SITE_URL` | your Vercel URL (e.g. `https://kgt-smart-learner.vercel.app`) |

6. Click **Deploy**

Vercel gives you a URL like `https://kgt-smart-learner.vercel.app`. Your frontend is live.

---

## 11. Deploy API → Railway

Railway is the recommended host for the Node.js API. Free tier included.

### 11.1 Create account and new project
1. Go to https://railway.app → New Project
2. Choose **Deploy from GitHub repo**
3. Select your repo

### 11.2 Configure the service
1. Click the service that was created
2. Go to **Settings → General → Root Directory** → set to `apps/api`
3. Build command: `pnpm install`
4. Start command: `node src/app.js`

### 11.3 Add environment variables
In Railway → your service → **Variables** tab, add:

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `PORT` | `4000` |
| `DATABASE_URL` | your Supabase PostgreSQL connection string |
| `SUPABASE_URL` | `https://YOUR_PROJECT_ID.supabase.co` |
| `SUPABASE_SERVICE_KEY` | your service_role key |
| `JWT_SECRET` | same long random string as local |
| `JWT_EXPIRES_IN` | `7d` |
| `ALLOWED_ORIGINS` | your Vercel URL, e.g. `https://kgt-smart-learner.vercel.app` |
| `RESEND_API_KEY` | your Resend key (if using email) |

### 11.4 Deploy
Railway auto-deploys when you push to GitHub. The API URL will look like:
`https://tutor-app-production.up.railway.app`

### Alternative: Render
If you prefer Render (https://render.com):
1. New Web Service → connect GitHub repo
2. Root directory: `apps/api`
3. Build command: `pnpm install`
4. Start command: `node src/app.js`
5. Add the same environment variables as above

---

## 12. Post-Deploy Configuration

After both Vercel and Railway are live, update these settings:

### 12.1 Update API URL in Vercel
In Vercel dashboard → your project → **Settings → Environment Variables**:
- Update `NEXT_PUBLIC_API_URL` to your Railway URL, e.g.:
  `https://tutor-app-production.up.railway.app/api/v1`
- Redeploy (Vercel → Deployments → click the three dots → Redeploy)

### 12.2 Update CORS in Railway
In Railway → Variables:
- Update `ALLOWED_ORIGINS` to your final Vercel URL, e.g.:
  `https://kgt-smart-learner.vercel.app`
- Railway auto-redeploys on variable changes

### 12.3 Update Supabase Auth settings (if using Supabase Auth features)
In Supabase → **Authentication → URL Configuration**:
- **Site URL**: `https://kgt-smart-learner.vercel.app`
- **Redirect URLs**: Add `https://kgt-smart-learner.vercel.app/**`

### 12.4 Final production check
Visit your Vercel URL and confirm:
- [ ] Home page loads
- [ ] `/courses` shows courses
- [ ] `/study` shows study materials
- [ ] `/staff/login` login works
- [ ] Admin dashboard loads after login
- [ ] Health check: `https://your-railway-url.up.railway.app/health` returns `{"status":"ok"}`

---

## 13. Troubleshooting

### `pnpm: command not found` on Windows
Run PowerShell as Administrator and set execution policy:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
npm install -g pnpm
```

### `ECONNREFUSED` when API tries to connect to database
Check that `DATABASE_URL` in `apps/api/.env` is correct. Test connection:
```powershell
node -e "require('dotenv').config(); const { Pool } = require('pg'); const p = new Pool({connectionString: process.env.DATABASE_URL}); p.query('SELECT 1').then(() => console.log('DB OK')).catch(e => console.error(e.message));"
```
Run this from inside `apps/api/`.

### `SUPABASE_URL and SUPABASE_SERVICE_KEY must be set` error
The API now requires these env vars. Make sure `apps/api/.env` exists and has both values.

### Port already in use (EADDRINUSE)
Kill the process using port 4000:
```powershell
netstat -ano | findstr :4000
taskkill /PID <PID_NUMBER> /F
```

### `Cannot find module '@supabase/supabase-js'` in API
Run `pnpm install` from the root of the project (not inside apps/api):
```powershell
cd C:\Projects\Tutor
pnpm install
```

### `next: command not found`
Same fix — run `pnpm install` from the monorepo root, not inside apps/web.

### Line ending issues on Windows (CRLF vs LF)
If you see strange errors in shell scripts, configure Git to not auto-convert line endings:
```powershell
git config core.autocrlf false
```
Then re-checkout the files.

### Vercel build fails — "Module not found"
Verify the **Root Directory** in Vercel settings is set to `apps/web`, not the repo root.

### Railway API crashes on startup
Check Railway logs (Deployments → click deploy → View Logs). Most common cause: missing environment variable. Make sure all variables from Section 11.3 are set.

---

## Quick Reference — All Environment Variables

### `apps/api/.env` (development) / Railway Variables (production)

| Variable | Example Value | Required |
|----------|--------------|---------|
| `NODE_ENV` | `development` / `production` | Yes |
| `PORT` | `4000` | Yes |
| `DATABASE_URL` | `postgresql://postgres:pw@db.xxx.supabase.co:5432/postgres` | Yes |
| `SUPABASE_URL` | `https://xxx.supabase.co` | Yes |
| `SUPABASE_SERVICE_KEY` | `eyJhbGci...` (service_role key) | Yes |
| `JWT_SECRET` | any long random string | Yes |
| `JWT_EXPIRES_IN` | `7d` | Yes |
| `ALLOWED_ORIGINS` | `http://localhost:3000` / Vercel URL | Yes |
| `RESEND_API_KEY` | `re_xxx` | Optional |

### `apps/web/.env.local` (development) / Vercel Env Vars (production)

| Variable | Example Value | Required |
|----------|--------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxx.supabase.co` | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGci...` (anon key) | Yes |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api/v1` / Railway URL | Yes |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` / Vercel URL | Yes |

---

*Last updated: 2026-05-12 · KGT Smart Learner Tuition Management System*
