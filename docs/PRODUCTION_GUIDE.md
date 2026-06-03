# Tuition Management System — Complete Production Guide

> This guide assumes you are a beginner. Every step is explained in detail with real code, exact commands, and common errors you will face along the way. Read every section before writing code.

---

## Table of Contents

1. [Before You Start — Tools & Accounts](#1-before-you-start--tools--accounts)
2. [Project Initialization](#2-project-initialization)
3. [Supabase Setup (Database + Auth + Storage)](#3-supabase-setup-database--auth--storage)
4. [Database Migrations (All SQL)](#4-database-migrations-all-sql)
5. [Row Level Security — Full Setup](#5-row-level-security--full-setup)
6. [Supabase Storage Buckets](#6-supabase-storage-buckets)
7. [Node.js Backend — Production Setup](#7-nodejs-backend--production-setup)
8. [Authentication Middleware](#8-authentication-middleware)
9. [Input Validation](#9-input-validation)
10. [Error Handling](#10-error-handling)
11. [Logging](#11-logging)
12. [Rate Limiting & Security Headers](#12-rate-limiting--security-headers)
13. [File Upload Handling](#13-file-upload-handling)
14. [Next.js Frontend — Production Setup](#14-nextjs-frontend--production-setup)
15. [Auth Flow in Next.js](#15-auth-flow-in-nextjs)
16. [Protected Routes Middleware](#16-protected-routes-middleware)
17. [Environment Variables — All Environments](#17-environment-variables--all-environments)
18. [Common Errors & Fixes](#18-common-errors--fixes)
19. [Testing Strategy](#19-testing-strategy)
20. [Deployment — Step by Step](#20-deployment--step-by-step)
21. [Production Security Checklist](#21-production-security-checklist)
22. [Monitoring & Alerting](#22-monitoring--alerting)
23. [Database Backup & Recovery](#23-database-backup--recovery)
24. [Performance Optimization](#24-performance-optimization)
25. [CI/CD Pipeline](#25-cicd-pipeline)

---

## 1. Before You Start — Tools & Accounts

### Required Software (Install These First)

```bash
# Check Node.js version — must be 18 or higher
node --version
# If below 18, install from https://nodejs.org (LTS version)

# Check npm
npm --version

# Install pnpm (faster than npm, used in this project)
npm install -g pnpm

# Install git
git --version

# Install the Supabase CLI
npm install -g supabase

# Verify Supabase CLI
supabase --version
```

### Required Accounts

| Service    | URL                         | Purpose                          | Cost        |
|------------|-----------------------------|----------------------------------|-------------|
| Supabase   | supabase.com                | Database, Auth, Storage          | Free tier   |
| Vercel     | vercel.com                  | Host Next.js frontend            | Free tier   |
| Railway    | railway.app                 | Host Node.js API                 | $5/month    |
| Resend     | resend.com                  | Send emails                      | Free tier   |
| Sentry     | sentry.io                   | Error monitoring                 | Free tier   |
| GitHub     | github.com                  | Code hosting, CI/CD              | Free        |

### VS Code Extensions (Install These)

- **ESLint** — catches code errors
- **Prettier** — formats code
- **Prisma** (optional) — SQL syntax highlighting
- **GitLens** — git blame in editor
- **Thunder Client** — test APIs inside VS Code (like Postman)

---

## 2. Project Initialization

### Step 2.1 — Create the Monorepo

```bash
# Create root project folder
mkdir tuition-system
cd tuition-system

# Initialize git
git init

# Create folder structure
mkdir -p apps/web apps/api apps/api/src packages/shared supabase/migrations

# Initialize root package.json (for workspaces)
cat > package.json << 'EOF'
{
  "name": "tuition-system",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev:api": "pnpm --filter api dev",
    "dev:web": "pnpm --filter web dev",
    "dev": "concurrently \"pnpm dev:api\" \"pnpm dev:web\""
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
EOF
```

### Step 2.2 — Initialize Node.js API

```bash
cd apps/api

cat > package.json << 'EOF'
{
  "name": "api",
  "version": "1.0.0",
  "main": "src/app.js",
  "scripts": {
    "dev": "nodemon src/app.js",
    "start": "node src/app.js",
    "test": "jest --coverage"
  }
}
EOF

# Install all backend dependencies
pnpm add express @supabase/supabase-js zod helmet cors morgan winston express-rate-limit multer uuid dotenv
pnpm add -D nodemon jest supertest
```

### Step 2.3 — Initialize Next.js Frontend

```bash
cd ../web

# Create Next.js app with TypeScript and App Router
npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*"

# Install additional frontend dependencies
pnpm add @supabase/supabase-js @supabase/ssr axios react-hook-form @hookform/resolvers zod
pnpm add sonner lucide-react clsx tailwind-merge
```

### Step 2.4 — Create .gitignore

```bash
cd ../..  # back to root

cat > .gitignore << 'EOF'
# Dependencies
node_modules/
.pnpm-store/

# Environment variables (NEVER commit these)
.env
.env.local
.env.production
.env.*.local

# Build outputs
.next/
dist/
build/

# Logs
*.log
logs/

# OS files
.DS_Store
Thumbs.db

# Editor
.vscode/settings.json
.idea/

# Supabase
supabase/.branches
supabase/.temp
EOF
```

**CRITICAL:** Never commit `.env` files. Your Supabase keys give full database access.

---

## 3. Supabase Setup (Database + Auth + Storage)

### Step 3.1 — Create Supabase Project

1. Go to **supabase.com** → Sign up → **New Project**
2. Choose a name: `tuition-system`
3. Set a strong database password (save this somewhere safe)
4. Choose region closest to your users (e.g., `ap-south-1` for India)
5. Wait 2–3 minutes for the project to initialize

### Step 3.2 — Get Your Keys

Go to **Settings → API** in your Supabase dashboard:

```
Project URL:       https://xyzxyzxyz.supabase.co
Anon/Public key:   eyJhbGciOiJ... (safe to use on frontend)
Service role key:  eyJhbGciOiJ... (NEVER use on frontend — full DB access)
```

### Step 3.3 — Configure Auth Settings

Go to **Authentication → Settings**:

- **Site URL:** `http://localhost:3000` (change to your domain in production)
- **Redirect URLs:** Add `http://localhost:3000/auth/callback`
- **Email confirmations:** Enable for production, disable during development
- **JWT expiry:** Set to `3600` (1 hour) — users re-authenticate every hour

### Step 3.4 — Email Templates (Auth)

Go to **Authentication → Email Templates**. Customize:
- **Confirm signup** — add your institute name
- **Reset password** — add your institute name
- **Magic link** — not needed, can disable

---

## 4. Database Migrations (All SQL)

Run these SQL scripts one by one in **Supabase → SQL Editor → New Query**.

> Always run migrations in order. If you get an error, fix it before running the next one.

### Migration 001 — Enable Extensions

```sql
-- Migration 001: Enable required PostgreSQL extensions
-- Run this first, before creating any tables

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";   -- for text search

-- Verify extensions are enabled
SELECT * FROM pg_extension WHERE extname IN ('uuid-ossp', 'pg_trgm');
```

**Expected output:** 2 rows returned. If 0 rows, the extension failed — check if your Supabase plan supports it.

---

### Migration 002 — Users Table

```sql
-- Migration 002: users table (linked to Supabase Auth)

CREATE TABLE public.users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL CHECK (char_length(full_name) >= 2 AND char_length(full_name) <= 100),
  email       TEXT NOT NULL UNIQUE,
  phone       TEXT CHECK (phone ~ '^\+?[0-9]{10,15}$'),
  role        TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('admin', 'teacher', 'student')),
  avatar_url  TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at on every row change
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger: create a users row when someone signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
```

---

### Migration 003 — Students Table

```sql
-- Migration 003: students table

CREATE TABLE public.students (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  roll_number     TEXT UNIQUE,
  date_of_birth   DATE CHECK (date_of_birth > '1990-01-01' AND date_of_birth < CURRENT_DATE),
  parent_name     TEXT CHECK (char_length(parent_name) <= 100),
  parent_phone    TEXT CHECK (parent_phone ~ '^\+?[0-9]{10,15}$'),
  address         TEXT CHECK (char_length(address) <= 500),
  admission_date  DATE NOT NULL DEFAULT CURRENT_DATE,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER students_updated_at
  BEFORE UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Index for fast lookups
CREATE INDEX idx_students_user_id ON public.students(user_id);
CREATE INDEX idx_students_roll_number ON public.students(roll_number) WHERE roll_number IS NOT NULL;
CREATE INDEX idx_students_is_active ON public.students(is_active);

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
```

---

### Migration 004 — Teachers Table

```sql
-- Migration 004: teachers table

CREATE TABLE public.teachers (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  subject        TEXT CHECK (char_length(subject) <= 100),
  qualification  TEXT CHECK (char_length(qualification) <= 200),
  joining_date   DATE NOT NULL DEFAULT CURRENT_DATE,
  salary         NUMERIC(10, 2) CHECK (salary >= 0),
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER teachers_updated_at
  BEFORE UPDATE ON public.teachers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_teachers_user_id ON public.teachers(user_id);
CREATE INDEX idx_teachers_is_active ON public.teachers(is_active);

ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
```

---

### Migration 005 — Classes Table

```sql
-- Migration 005: classes table

CREATE TABLE public.classes (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           TEXT NOT NULL CHECK (char_length(name) >= 2 AND char_length(name) <= 100),
  grade          TEXT CHECK (char_length(grade) <= 20),
  section        TEXT CHECK (char_length(section) <= 20),
  academic_year  TEXT CHECK (academic_year ~ '^\d{4}-\d{4}$'),  -- e.g. "2024-2025"
  description    TEXT CHECK (char_length(description) <= 500),
  max_students   INT CHECK (max_students > 0 AND max_students <= 500),
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_by     UUID NOT NULL REFERENCES public.users(id),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER classes_updated_at
  BEFORE UPDATE ON public.classes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_classes_is_active ON public.classes(is_active);
CREATE INDEX idx_classes_academic_year ON public.classes(academic_year);

ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
```

---

### Migration 006 — Class Enrollments (Student ↔ Class)

```sql
-- Migration 006: class_enrollments (many-to-many: students ↔ classes)

CREATE TABLE public.class_enrollments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id    UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  enrolled_by UUID NOT NULL REFERENCES public.users(id),
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (student_id, class_id)
);

CREATE INDEX idx_class_enrollments_student_id ON public.class_enrollments(student_id);
CREATE INDEX idx_class_enrollments_class_id ON public.class_enrollments(class_id);
-- Composite index for "which classes is this student in" query
CREATE INDEX idx_class_enrollments_student_active ON public.class_enrollments(student_id, is_active);

ALTER TABLE public.class_enrollments ENABLE ROW LEVEL SECURITY;
```

---

### Migration 007 — Teacher Assignments (Teacher ↔ Class)

```sql
-- Migration 007: teacher_assignments (many-to-many: teachers ↔ classes)

CREATE TABLE public.teacher_assignments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id  UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
  class_id    UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  assigned_by UUID NOT NULL REFERENCES public.users(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (teacher_id, class_id)
);

CREATE INDEX idx_teacher_assignments_teacher_id ON public.teacher_assignments(teacher_id);
CREATE INDEX idx_teacher_assignments_class_id ON public.teacher_assignments(class_id);

ALTER TABLE public.teacher_assignments ENABLE ROW LEVEL SECURITY;
```

---

### Migration 008 — Courses Table

```sql
-- Migration 008: courses table

CREATE TABLE public.courses (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by    UUID NOT NULL REFERENCES public.users(id),
  title         TEXT NOT NULL CHECK (char_length(title) >= 3 AND char_length(title) <= 200),
  description   TEXT CHECK (char_length(description) <= 2000),
  thumbnail_url TEXT,
  price         NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  currency      TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
  is_free       BOOLEAN NOT NULL DEFAULT FALSE,
  is_published  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER courses_updated_at
  BEFORE UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_courses_is_published ON public.courses(is_published);
CREATE INDEX idx_courses_is_free ON public.courses(is_free);

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
```

---

### Migration 009 — Materials Table

```sql
-- Migration 009: materials table (PDFs, notes, slides)

CREATE TABLE public.materials (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id    UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES public.users(id),
  title       TEXT NOT NULL CHECK (char_length(title) >= 2 AND char_length(title) <= 200),
  description TEXT CHECK (char_length(description) <= 1000),
  file_url    TEXT NOT NULL,
  file_name   TEXT NOT NULL,
  file_size   BIGINT CHECK (file_size > 0),  -- in bytes
  file_type   TEXT NOT NULL CHECK (file_type IN ('pdf', 'doc', 'docx', 'ppt', 'pptx', 'image', 'other')),
  is_free     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER materials_updated_at
  BEFORE UPDATE ON public.materials
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_materials_class_id ON public.materials(class_id);
CREATE INDEX idx_materials_is_free ON public.materials(is_free);

ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
```

---

### Migration 010 — Lectures Table

```sql
-- Migration 010: lectures table (video content)

CREATE TABLE public.lectures (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id         UUID REFERENCES public.classes(id) ON DELETE SET NULL,
  course_id        UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  uploaded_by      UUID NOT NULL REFERENCES public.users(id),
  title            TEXT NOT NULL CHECK (char_length(title) >= 2 AND char_length(title) <= 200),
  description      TEXT CHECK (char_length(description) <= 1000),
  video_url        TEXT NOT NULL,
  thumbnail_url    TEXT,
  duration_seconds INT CHECK (duration_seconds > 0),
  is_free          BOOLEAN NOT NULL DEFAULT FALSE,
  order_index      INT NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- At least one of class_id or course_id must be set
  CONSTRAINT lecture_must_have_context CHECK (class_id IS NOT NULL OR course_id IS NOT NULL)
);

CREATE TRIGGER lectures_updated_at
  BEFORE UPDATE ON public.lectures
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_lectures_class_id ON public.lectures(class_id);
CREATE INDEX idx_lectures_course_id ON public.lectures(course_id);
CREATE INDEX idx_lectures_order ON public.lectures(course_id, order_index);

ALTER TABLE public.lectures ENABLE ROW LEVEL SECURITY;
```

---

### Migration 011 — Payments Table (Create Before course_enrollments)

```sql
-- Migration 011: payments table
-- Create this BEFORE course_enrollments because enrollments reference payments

CREATE TABLE public.payments (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id       UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  amount           NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  currency         TEXT NOT NULL DEFAULT 'INR',
  payment_method   TEXT CHECK (payment_method IN ('cash', 'upi', 'bank_transfer', 'card', 'razorpay', 'stripe')),
  transaction_id   TEXT UNIQUE,  -- from payment gateway
  gateway_order_id TEXT,         -- Razorpay order_id
  gateway_response JSONB,        -- full gateway response for auditing
  status           TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed', 'refunded')),
  payment_date     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  received_by      UUID REFERENCES public.users(id),
  notes            TEXT CHECK (char_length(notes) <= 500),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_student_id ON public.payments(student_id);
CREATE INDEX idx_payments_status ON public.payments(status);
CREATE INDEX idx_payments_payment_date ON public.payments(payment_date);
CREATE INDEX idx_payments_transaction_id ON public.payments(transaction_id) WHERE transaction_id IS NOT NULL;

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
```

---

### Migration 012 — Course Enrollments (Student ↔ Course)

```sql
-- Migration 012: course_enrollments (many-to-many: students ↔ courses)

CREATE TABLE public.course_enrollments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id   UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  course_id    UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  payment_id   UUID REFERENCES public.payments(id),
  enrolled_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at   TIMESTAMPTZ,  -- NULL = lifetime access
  UNIQUE (student_id, course_id)
);

CREATE INDEX idx_course_enrollments_student_id ON public.course_enrollments(student_id);
CREATE INDEX idx_course_enrollments_course_id ON public.course_enrollments(course_id);

ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;
```

---

### Migration 013 — Attendance Table

```sql
-- Migration 013: attendance table

CREATE TABLE public.attendance (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id    UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  marked_by   UUID NOT NULL REFERENCES public.users(id),
  date        DATE NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
  notes       TEXT CHECK (char_length(notes) <= 300),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- One attendance record per student per class per day
  UNIQUE (student_id, class_id, date)
);

CREATE INDEX idx_attendance_student_id ON public.attendance(student_id);
CREATE INDEX idx_attendance_class_id ON public.attendance(class_id);
CREATE INDEX idx_attendance_date ON public.attendance(date);
-- Composite index for monthly reports: "all attendance for a class in a month"
CREATE INDEX idx_attendance_class_date ON public.attendance(class_id, date);
-- Composite index for student attendance report
CREATE INDEX idx_attendance_student_date ON public.attendance(student_id, date);

ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
```

---

### Migration 014 — Fees Table

```sql
-- Migration 014: fees table

CREATE TABLE public.fees (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  class_id    UUID REFERENCES public.classes(id) ON DELETE SET NULL,
  amount      NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  currency    TEXT NOT NULL DEFAULT 'INR',
  due_date    DATE NOT NULL,
  description TEXT NOT NULL CHECK (char_length(description) >= 3 AND char_length(description) <= 200),
  fee_type    TEXT NOT NULL DEFAULT 'tuition' CHECK (fee_type IN ('tuition', 'admission', 'exam', 'material', 'other')),
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'partial', 'waived')),
  created_by  UUID NOT NULL REFERENCES public.users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER fees_updated_at
  BEFORE UPDATE ON public.fees
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_fees_student_id ON public.fees(student_id);
CREATE INDEX idx_fees_status ON public.fees(status);
CREATE INDEX idx_fees_due_date ON public.fees(due_date);
-- For "overdue fees" query
CREATE INDEX idx_fees_pending_due ON public.fees(due_date, status) WHERE status = 'pending';

ALTER TABLE public.fees ENABLE ROW LEVEL SECURITY;
```

---

### Migration 015 — Fee-Payment Link

```sql
-- Migration 015: fee_payments (links a payment to a fee)
-- A fee can have multiple partial payments

CREATE TABLE public.fee_payments (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fee_id     UUID NOT NULL REFERENCES public.fees(id) ON DELETE RESTRICT,
  payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE RESTRICT,
  amount     NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (fee_id, payment_id)
);

CREATE INDEX idx_fee_payments_fee_id ON public.fee_payments(fee_id);
CREATE INDEX idx_fee_payments_payment_id ON public.fee_payments(payment_id);

-- No RLS needed here, controlled via fees and payments policies
```

---

### Migration 016 — Admissions Table

```sql
-- Migration 016: admissions table

CREATE TABLE public.admissions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name       TEXT NOT NULL CHECK (char_length(full_name) >= 2 AND char_length(full_name) <= 100),
  email           TEXT CHECK (email ~ '^[^@]+@[^@]+\.[^@]+$'),
  phone           TEXT NOT NULL CHECK (phone ~ '^\+?[0-9]{10,15}$'),
  date_of_birth   DATE,
  class_applying  TEXT CHECK (char_length(class_applying) <= 50),
  parent_name     TEXT CHECK (char_length(parent_name) <= 100),
  parent_phone    TEXT CHECK (parent_phone ~ '^\+?[0-9]{10,15}$'),
  address         TEXT CHECK (char_length(address) <= 500),
  notes           TEXT CHECK (char_length(notes) <= 1000),
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'waitlisted')),
  reviewed_by     UUID REFERENCES public.users(id),
  admin_notes     TEXT CHECK (char_length(admin_notes) <= 1000),
  applied_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at     TIMESTAMPTZ
);

CREATE INDEX idx_admissions_status ON public.admissions(status);
CREATE INDEX idx_admissions_applied_at ON public.admissions(applied_at);

ALTER TABLE public.admissions ENABLE ROW LEVEL SECURITY;
```

---

### Migration 017 — Audit Log

```sql
-- Migration 017: audit_log (tracks all important changes)
-- Critical for production: fee disputes, attendance corrections, data changes

CREATE TABLE public.audit_log (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES public.users(id) ON DELETE SET NULL,
  action      TEXT NOT NULL,           -- e.g. 'UPDATE_FEE_STATUS', 'DELETE_STUDENT'
  table_name  TEXT NOT NULL,
  record_id   UUID,
  old_data    JSONB,                   -- what it was before
  new_data    JSONB,                   -- what it changed to
  ip_address  INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_log_user_id ON public.audit_log(user_id);
CREATE INDEX idx_audit_log_table_record ON public.audit_log(table_name, record_id);
CREATE INDEX idx_audit_log_created_at ON public.audit_log(created_at);

-- No RLS: only accessible via service role key (admin only)
```

---

## 5. Row Level Security — Full Setup

Run these policies after all tables are created.

### Users RLS

```sql
-- Users can read their own row
CREATE POLICY "users_read_own"
  ON public.users FOR SELECT
  USING (id = auth.uid());

-- Admins can read all users
CREATE POLICY "admin_read_all_users"
  ON public.users FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- Admins can update any user
CREATE POLICY "admin_update_users"
  ON public.users FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- Users can update their own profile (but not their role)
CREATE POLICY "users_update_own_profile"
  ON public.users FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = (SELECT role FROM public.users WHERE id = auth.uid())  -- cannot change own role
  );
```

### Students RLS

```sql
-- Students can only read their own student record
CREATE POLICY "student_read_own"
  ON public.students FOR SELECT
  USING (user_id = auth.uid());

-- Teachers can read students in their classes
CREATE POLICY "teacher_read_class_students"
  ON public.students FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.teacher_assignments ta
      JOIN public.teachers t ON t.id = ta.teacher_id
      JOIN public.class_enrollments ce ON ce.class_id = ta.class_id
      WHERE t.user_id = auth.uid()
        AND ce.student_id = students.id
    )
  );

-- Admins can do everything on students
CREATE POLICY "admin_all_students"
  ON public.students FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
```

### Materials RLS

```sql
-- Anyone can read free materials for classes they are enrolled in
CREATE POLICY "student_read_enrolled_materials"
  ON public.materials FOR SELECT
  USING (
    is_free = TRUE
    AND EXISTS (
      SELECT 1 FROM public.class_enrollments ce
      JOIN public.students s ON s.id = ce.student_id
      WHERE ce.class_id = materials.class_id
        AND s.user_id = auth.uid()
    )
  );

-- Teachers can read materials for their assigned classes
CREATE POLICY "teacher_read_assigned_class_materials"
  ON public.materials FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.teacher_assignments ta
      JOIN public.teachers t ON t.id = ta.teacher_id
      WHERE t.user_id = auth.uid() AND ta.class_id = materials.class_id
    )
  );

-- Teachers and admins can insert materials
CREATE POLICY "staff_insert_materials"
  ON public.materials FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );

-- Admins can do everything
CREATE POLICY "admin_all_materials"
  ON public.materials FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
```

### Attendance RLS

```sql
-- Students can read their own attendance
CREATE POLICY "student_read_own_attendance"
  ON public.attendance FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = attendance.student_id AND s.user_id = auth.uid()
    )
  );

-- Teachers can read/write attendance for their assigned classes only
CREATE POLICY "teacher_manage_class_attendance"
  ON public.attendance FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.teacher_assignments ta
      JOIN public.teachers t ON t.id = ta.teacher_id
      WHERE t.user_id = auth.uid() AND ta.class_id = attendance.class_id
    )
  );

-- Admins can do everything
CREATE POLICY "admin_all_attendance"
  ON public.attendance FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
```

### Fees & Payments RLS

```sql
-- Students can only read their own fees
CREATE POLICY "student_read_own_fees"
  ON public.fees FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = fees.student_id AND s.user_id = auth.uid()
    )
  );

-- Only admins can manage fees
CREATE POLICY "admin_all_fees"
  ON public.fees FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- Students can read their own payments
CREATE POLICY "student_read_own_payments"
  ON public.payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = payments.student_id AND s.user_id = auth.uid()
    )
  );

-- Only admins can insert/update payments
CREATE POLICY "admin_all_payments"
  ON public.payments FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
```

### Admissions RLS

```sql
-- Anyone can submit an admission (INSERT only, no auth required)
CREATE POLICY "public_insert_admissions"
  ON public.admissions FOR INSERT
  WITH CHECK (TRUE);

-- Only admins can read and manage admissions
CREATE POLICY "admin_all_admissions"
  ON public.admissions FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
```

---

## 6. Supabase Storage Buckets

Go to **Storage → Buckets → New Bucket**.

### Bucket 1: `public-materials`

- Name: `public-materials`
- Public: **YES** (free PDFs anyone can view)
- Allowed MIME types: `application/pdf,image/*,application/msword,application/vnd.openxmlformats-officedocument.*`
- Max file size: `20971520` (20 MB)

### Bucket 2: `private-lectures`

- Name: `private-lectures`
- Public: **NO** (requires signed URL)
- Allowed MIME types: `video/mp4,video/webm,video/ogg`
- Max file size: `524288000` (500 MB)

### Bucket 3: `avatars`

- Name: `avatars`
- Public: **YES**
- Allowed MIME types: `image/jpeg,image/png,image/webp`
- Max file size: `2097152` (2 MB)

### Storage Policies (Run in SQL Editor)

```sql
-- Allow authenticated users to upload to avatars
CREATE POLICY "avatar_upload"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow teachers/admins to upload to public-materials
CREATE POLICY "staff_upload_materials"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'public-materials'
    AND EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );

-- Allow teachers/admins to upload to private-lectures
CREATE POLICY "staff_upload_lectures"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'private-lectures'
    AND EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );
```

---

## 7. Node.js Backend — Production Setup

### `apps/api/src/app.js`

```js
require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const { errorHandler } = require('./middleware/errorHandler');
const { generalLimiter } = require('./middleware/rateLimiter');
const routes = require('./routes');
const logger = require('./lib/logger');

const app = express();

// ─── Security Headers ────────────────────────────────────────────────────────
app.use(helmet());

// ─── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(',');
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS: Origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── Body Parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));  // Prevent large payload attacks
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ─── Logging ───────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));
}

// ─── Rate Limiting ─────────────────────────────────────────────────────────────
app.use('/api/', generalLimiter);

// ─── Health Check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), env: process.env.NODE_ENV });
});

// ─── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/v1', routes);

// ─── 404 Handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found', path: req.originalUrl });
});

// ─── Global Error Handler ──────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  logger.info(`API server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});

module.exports = app;
```

---

## 8. Authentication Middleware

### `apps/api/src/middleware/requireAuth.js`

```js
const supabase = require('../lib/supabase');
const { AppError } = require('./errorHandler');

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('No authentication token provided', 401);
    }

    const token = authHeader.split('Bearer ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      throw new AppError('Invalid or expired token', 401);
    }

    // Fetch role from your users table (don't trust JWT claims alone)
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('id, full_name, email, role, is_active')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      throw new AppError('User profile not found', 401);
    }

    if (!profile.is_active) {
      throw new AppError('Account has been deactivated', 403);
    }

    req.user = profile;
    next();
  } catch (err) {
    next(err);
  }
}

function requireRole(...roles) {
  return [
    requireAuth,
    (req, res, next) => {
      if (!roles.includes(req.user.role)) {
        return next(new AppError(`Access denied. Required role: ${roles.join(' or ')}`, 403));
      }
      next();
    },
  ];
}

module.exports = { requireAuth, requireRole };
```

### `apps/api/src/lib/supabase.js`

```js
const { createClient } = require('@supabase/supabase-js');

if (!process.env.SUPABASE_URL) throw new Error('Missing SUPABASE_URL environment variable');
if (!process.env.SUPABASE_SERVICE_KEY) throw new Error('Missing SUPABASE_SERVICE_KEY environment variable');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,  // Service key bypasses RLS — use carefully
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

module.exports = supabase;
```

---

## 9. Input Validation

### `apps/api/src/middleware/validate.js`

```js
const { ZodError } = require('zod');
const { AppError } = require('./errorHandler');

function validate(schema) {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const messages = err.errors.map(e => `${e.path.join('.')}: ${e.message}`);
        return next(new AppError(`Validation failed: ${messages.join(', ')}`, 400));
      }
      next(err);
    }
  };
}

module.exports = { validate };
```

### `apps/api/src/schemas/student.schema.js`

```js
const { z } = require('zod');

const createStudentSchema = z.object({
  full_name: z.string().min(2, 'Name too short').max(100, 'Name too long').trim(),
  email: z.string().email('Invalid email format'),
  phone: z.string().regex(/^\+?[0-9]{10,15}$/, 'Invalid phone number'),
  date_of_birth: z.string().datetime().optional().nullable(),
  parent_name: z.string().max(100).optional().nullable(),
  parent_phone: z.string().regex(/^\+?[0-9]{10,15}$/).optional().nullable(),
  address: z.string().max(500).optional().nullable(),
  class_id: z.string().uuid('Invalid class ID').optional(),
});

const updateStudentSchema = createStudentSchema.partial().omit({ email: true });

module.exports = { createStudentSchema, updateStudentSchema };
```

---

## 10. Error Handling

### `apps/api/src/middleware/errorHandler.js`

```js
const logger = require('../lib/logger');

class AppError extends Error {
  constructor(message, statusCode = 500, code = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;  // Operational errors = expected, safe to send to client
    Error.captureStackTrace(this, this.constructor);
  }
}

function errorHandler(err, req, res, next) {
  // Log every error
  logger.error({
    message: err.message,
    statusCode: err.statusCode || 500,
    stack: err.stack,
    path: req.originalUrl,
    method: req.method,
    userId: req.user?.id || 'unauthenticated',
  });

  // Supabase unique constraint violation
  if (err.code === '23505') {
    return res.status(409).json({ error: 'A record with this information already exists' });
  }

  // Supabase foreign key violation
  if (err.code === '23503') {
    return res.status(400).json({ error: 'Referenced record does not exist' });
  }

  // CORS error
  if (err.message?.includes('CORS')) {
    return res.status(403).json({ error: err.message });
  }

  // Our own operational errors
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.code && { code: err.code }),
    });
  }

  // Unknown errors — don't leak details to client in production
  if (process.env.NODE_ENV === 'production') {
    return res.status(500).json({ error: 'An unexpected error occurred. Please try again.' });
  }

  // In development, show full error
  res.status(500).json({
    error: err.message,
    stack: err.stack,
  });
}

module.exports = { AppError, errorHandler };
```

---

## 11. Logging

### `apps/api/src/lib/logger.js`

```js
const winston = require('winston');
const path = require('path');

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'warn' : 'debug',
  format: logFormat,
  transports: [
    // Write errors to a file
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
      maxsize: 10 * 1024 * 1024,  // 10 MB
      maxFiles: 5,
    }),
    // Write all logs to combined.log
    new winston.transports.File({
      filename: path.join('logs', 'combined.log'),
      maxsize: 10 * 1024 * 1024,
      maxFiles: 5,
    }),
  ],
});

// In development, also print to console
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    ),
  }));
}

module.exports = logger;
```

Create the logs folder:

```bash
mkdir -p apps/api/logs
echo "logs/*.log" >> .gitignore
```

---

## 12. Rate Limiting & Security Headers

### `apps/api/src/middleware/rateLimiter.js`

```js
const rateLimit = require('express-rate-limit');

// General limit: 100 requests per 15 minutes per IP
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP. Please wait 15 minutes.' },
  skip: (req) => req.ip === '127.0.0.1',  // Don't limit localhost in dev
});

// Auth limit: 10 attempts per 15 minutes (prevent brute force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait 15 minutes.' },
});

// Upload limit: 20 uploads per hour
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { error: 'Upload limit reached. Please wait an hour.' },
});

module.exports = { generalLimiter, authLimiter, uploadLimiter };
```

Apply auth limiter to auth routes:

```js
// In routes/auth.routes.js
const { authLimiter } = require('../middleware/rateLimiter');
router.post('/login', authLimiter, authController.login);
router.post('/signup', authLimiter, authController.signup);
```

---

## 13. File Upload Handling

### `apps/api/src/middleware/upload.js`

```js
const multer = require('multer');
const { AppError } = require('./errorHandler');

const ALLOWED_PDF_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
const MAX_PDF_SIZE = 20 * 1024 * 1024;   // 20 MB
const MAX_VIDEO_SIZE = 500 * 1024 * 1024; // 500 MB

function createUploadMiddleware(allowedTypes, maxSize) {
  return multer({
    storage: multer.memoryStorage(),  // Hold in memory, upload to Supabase immediately
    limits: { fileSize: maxSize },
    fileFilter: (req, file, cb) => {
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new AppError(`File type ${file.mimetype} not allowed`, 400));
      }
    },
  });
}

const uploadMaterial = createUploadMiddleware(ALLOWED_PDF_TYPES, MAX_PDF_SIZE);
const uploadVideo = createUploadMiddleware(ALLOWED_VIDEO_TYPES, MAX_VIDEO_SIZE);

module.exports = { uploadMaterial, uploadVideo };
```

### `apps/api/src/services/storage.service.js`

```js
const supabase = require('../lib/supabase');
const { AppError } = require('../middleware/errorHandler');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

async function uploadFile(bucket, folder, file) {
  const ext = path.extname(file.originalname);
  const fileName = `${folder}/${uuidv4()}${ext}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) throw new AppError(`File upload failed: ${error.message}`, 500);

  if (bucket === 'public-materials') {
    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return { path: fileName, url: urlData.publicUrl };
  }

  return { path: fileName, url: null };  // Private bucket: generate signed URL on demand
}

async function getSignedUrl(bucket, filePath, expiresInSeconds = 3600) {
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(filePath, expiresInSeconds);

  if (error) throw new AppError('Failed to generate file access URL', 500);
  return data.signedUrl;
}

async function deleteFile(bucket, filePath) {
  const { error } = await supabase.storage.from(bucket).remove([filePath]);
  if (error) throw new AppError(`Failed to delete file: ${error.message}`, 500);
}

module.exports = { uploadFile, getSignedUrl, deleteFile };
```

---

## 14. Next.js Frontend — Production Setup

### `apps/web/lib/supabase/client.ts`

```ts
import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

### `apps/web/lib/supabase/server.ts`

```ts
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server component — cookies can't be set, middleware handles refresh
          }
        },
      },
    }
  );
}
```

### `apps/web/lib/api.ts`

```ts
import axios from 'axios';
import { createClient } from './supabase/client';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach the Supabase JWT to every request
api.interceptors.request.use(async (config) => {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

// Handle 401 errors (expired token) by redirecting to login
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const supabase = createClient();
      await supabase.auth.signOut();
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

## 15. Auth Flow in Next.js

### Sign Up

```ts
// apps/web/app/(public)/auth/signup/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function signUp(formData: FormData) {
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    options: {
      data: {
        full_name: formData.get('full_name') as string,
        role: 'student',  // default role; admin changes role after signup
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  redirect('/auth/verify-email');
}
```

### Auth Callback Route

```ts
// apps/web/app/auth/callback/route.ts
import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/error`);
}
```

---

## 16. Protected Routes Middleware

### `apps/web/middleware.ts`

```ts
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_ROUTES = ['/', '/auth/login', '/auth/signup', '/auth/callback', '/admissions'];
const ADMIN_ROUTES = ['/admin'];
const TEACHER_ROUTES = ['/teacher'];

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;

  // Allow public routes without auth
  if (PUBLIC_ROUTES.some(route => pathname.startsWith(route))) {
    return supabaseResponse;
  }

  // Not logged in → redirect to login
  if (!user) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  // Check role for protected sections
  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  const role = profile?.role;

  if (ADMIN_ROUTES.some(r => pathname.startsWith(r)) && role !== 'admin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (TEACHER_ROUTES.some(r => pathname.startsWith(r)) && !['admin', 'teacher'].includes(role)) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
```

---

## 17. Environment Variables — All Environments

### `apps/api/.env` (development)

```env
NODE_ENV=development
PORT=4000

# Supabase (get from Supabase dashboard → Settings → API)
SUPABASE_URL=https://xyzxyz.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...

# CORS — which frontends can call this API
ALLOWED_ORIGINS=http://localhost:3000

# Email (Resend)
RESEND_API_KEY=re_xxxxxxxxxxxx

# Payments (Razorpay)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx

# Error monitoring (Sentry)
SENTRY_DSN=https://xxxxx@o0.ingest.sentry.io/xxxxx
```

### `apps/api/.env.production`

```env
NODE_ENV=production
PORT=4000

SUPABASE_URL=https://xyzxyz.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...

# Production frontend URL
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

RESEND_API_KEY=re_xxxxxxxxxxxx
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxx  # live key, not test
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
SENTRY_DSN=https://xxxxx@o0.ingest.sentry.io/xxxxx
```

### `apps/web/.env.local` (development)

```env
NEXT_PUBLIC_SUPABASE_URL=https://xyzxyz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...

# Your Node.js API
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1

# For auth callbacks
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Razorpay public key (safe to expose on frontend)
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
```

---

## 18. Common Errors & Fixes

This section covers every error you will likely encounter, with exact fix steps.

---

### Error: `new row violates row-level security policy`

**When it happens:** You try to INSERT/UPDATE a row but your RLS policy blocks it.

**How to debug:**
```sql
-- In Supabase SQL Editor, check which policies exist on a table
SELECT policyname, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'students';
```

**Fix:** Make sure:
1. The user's JWT is being sent (check `Authorization` header in browser DevTools → Network tab)
2. The RLS policy condition matches the user's actual role/id
3. You haven't forgotten to `ENABLE ROW LEVEL SECURITY` on the table

---

### Error: `JWT expired`

**When it happens:** User's session token is older than 1 hour (default Supabase JWT expiry).

**Fix in Node.js middleware:**
```js
// The Supabase client auto-refreshes tokens — make sure you're using getUser(), not decoding JWT manually
const { data: { user }, error } = await supabase.auth.getUser(token);
// error.message will be "JWT expired" if token is old
```

**Fix on frontend:** The `@supabase/ssr` client handles refresh automatically. If users still get logged out, check that your auth callback route is correct.

---

### Error: `Could not find a relationship between 'table_a' and 'table_b'`

**When it happens:** You try to use Supabase `.select('table_a(column), table_b(column)')` but the foreign key isn't set up.

**Fix:** Check your migration ran correctly:
```sql
-- Verify foreign keys exist
SELECT
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_name = 'class_enrollments';
```

---

### Error: `duplicate key value violates unique constraint`

**When it happens:** You try to enroll a student in a class they're already enrolled in, or mark attendance twice for the same day.

**HTTP response code:** 409 Conflict

**Fix in service layer:**
```js
// Check first before inserting
const { data: existing } = await supabase
  .from('class_enrollments')
  .select('id')
  .eq('student_id', studentId)
  .eq('class_id', classId)
  .single();

if (existing) {
  throw new AppError('Student is already enrolled in this class', 409);
}
```

Or use `upsert` if that's the intended behavior:
```js
await supabase.from('attendance').upsert(
  { student_id, class_id, date, status },
  { onConflict: 'student_id,class_id,date' }  // matches the UNIQUE constraint
);
```

---

### Error: `CORS policy: No 'Access-Control-Allow-Origin' header`

**When it happens:** Your Next.js frontend calls the Node.js API but CORS blocks it.

**Fix:**
1. Confirm `ALLOWED_ORIGINS` in your API `.env` exactly matches your frontend URL (no trailing slash)
2. Make sure you're calling `app.use(cors(...))` BEFORE defining routes
3. Check OPTIONS preflight is handled (the `cors()` middleware does this automatically)

---

### Error: `Cannot read properties of null (reading 'role')` in middleware

**When it happens:** A user authenticated in Supabase Auth but their row in `public.users` doesn't exist yet (trigger failed silently).

**Fix:** Check if the `on_auth_user_created` trigger ran:
```sql
-- In Supabase SQL Editor
SELECT COUNT(*) FROM auth.users;   -- how many auth users
SELECT COUNT(*) FROM public.users;  -- should match
```

If counts differ, the trigger failed. Fix the trigger and manually insert missing rows:
```sql
INSERT INTO public.users (id, email, full_name, role)
SELECT
  au.id,
  au.email,
  COALESCE(au.raw_user_meta_data->>'full_name', 'Unknown'),
  'student'
FROM auth.users au
WHERE au.id NOT IN (SELECT id FROM public.users);
```

---

### Error: `PayloadTooLargeError: request entity too large`

**When it happens:** Client sends a body larger than `10kb` limit in `express.json({ limit: '10kb' })`.

**Fix:** For file uploads, don't send the file as JSON. Use `multipart/form-data` with multer. The `10kb` limit only applies to JSON bodies.

---

### Error: `Error: Cannot find module '@/lib/supabase/client'`

**When it happens:** TypeScript path aliases not configured in `tsconfig.json`.

**Fix in `apps/web/tsconfig.json`:**
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

---

### Error: `supabase: command not found` after `npm install -g supabase`

**Fix:**
```bash
# Check if npm global bin is in PATH
npm config get prefix

# Add to your shell profile (.bashrc or .zshrc)
export PATH="$PATH:$(npm config get prefix)/bin"
source ~/.bashrc
```

---

### Error: Supabase Storage upload returns `new row violates storage policy`

**When it happens:** The storage bucket policy blocks the upload.

**Fix:**
```sql
-- Check existing storage policies
SELECT * FROM storage.policies WHERE bucket_id = 'public-materials';
```

Make sure the policy allows `INSERT` for the user's role (see Section 6 above).

---

### Error: Next.js `hydration mismatch`

**When it happens:** Server-rendered HTML doesn't match what React renders on the client (usually date/time formatting or auth-dependent content).

**Fix:**
```tsx
// Use dynamic import to disable SSR for auth-dependent components
import dynamic from 'next/dynamic';

const DashboardContent = dynamic(() => import('@/components/DashboardContent'), {
  ssr: false,
  loading: () => <div>Loading...</div>,
});
```

---

### Error: `too many connections` on Supabase

**When it happens:** You create a new Supabase client on every request instead of reusing one.

**Fix:** Create a single instance (already shown in `lib/supabase.js`). In Node.js, this file is cached after the first `require()`, so the client is shared.

---

## 19. Testing Strategy

### Test Setup

```bash
cd apps/api
pnpm add -D jest supertest @jest/globals

# Create jest config
cat > jest.config.js << 'EOF'
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  setupFilesAfterFramework: ['./src/__tests__/setup.js'],
  coverageDirectory: 'coverage',
  collectCoverageFrom: ['src/**/*.js', '!src/app.js'],
};
EOF
```

### `apps/api/src/__tests__/setup.js`

```js
process.env.NODE_ENV = 'test';
process.env.SUPABASE_URL = 'https://test.supabase.co';
process.env.SUPABASE_SERVICE_KEY = 'test-key';
```

### Example Integration Test

```js
// apps/api/src/__tests__/students.test.js
const request = require('supertest');
const app = require('../app');

describe('GET /api/v1/students', () => {
  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/v1/students');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No authentication token provided');
  });

  it('returns 403 for student role', async () => {
    // Mock requireRole middleware for this test
    // ...
    const res = await request(app)
      .get('/api/v1/students')
      .set('Authorization', 'Bearer student-token');
    expect(res.status).toBe(403);
  });
});
```

### Run Tests

```bash
pnpm test          # Run all tests
pnpm test --watch  # Watch mode during development
pnpm test --coverage  # Coverage report
```

---

## 20. Deployment — Step by Step

### Step 20.1 — Deploy Node.js API to Railway

1. Go to **railway.app** → New Project → **Deploy from GitHub**
2. Select your repository → select the `apps/api` root directory
3. Railway auto-detects Node.js and uses `npm start`
4. Go to **Variables** tab → Add all variables from `apps/api/.env.production`
5. Go to **Settings → Generate Domain** → copy the URL (e.g., `https://api-tuition.up.railway.app`)
6. Test: `curl https://api-tuition.up.railway.app/health`

### Step 20.2 — Deploy Next.js to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# From apps/web directory
cd apps/web
vercel

# Follow prompts:
# - Link to your account
# - Project name: tuition-web
# - Framework: Next.js (auto-detected)
```

In Vercel dashboard → **Settings → Environment Variables**, add:

```
NEXT_PUBLIC_SUPABASE_URL         = https://xyzxyz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY    = eyJ...
NEXT_PUBLIC_API_URL              = https://api-tuition.up.railway.app/api/v1
NEXT_PUBLIC_SITE_URL             = https://tuition-web.vercel.app
NEXT_PUBLIC_RAZORPAY_KEY_ID      = rzp_live_xxxx
```

### Step 20.3 — Update Supabase Auth Settings

After deploying, update in **Supabase → Authentication → Settings**:

- **Site URL:** `https://yourdomain.com`
- **Redirect URLs:** Add `https://yourdomain.com/auth/callback`

### Step 20.4 — Update CORS

In Railway → Variables → update `ALLOWED_ORIGINS`:
```
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### Step 20.5 — Custom Domain (Optional)

In Vercel → **Settings → Domains** → Add your domain. Point DNS:
- `A` record → Vercel IP
- `CNAME www` → `cname.vercel-dns.com`

---

## 21. Production Security Checklist

Run through this before going live.

### Database
- [ ] RLS is ENABLED on every table (`SELECT relrowsecurity FROM pg_class WHERE relname = 'students'`)
- [ ] Every table has at least one SELECT policy
- [ ] Service key is ONLY in the Node.js API backend, never in the frontend
- [ ] No `SELECT *` in production queries — select specific columns
- [ ] All foreign key columns have indexes
- [ ] Database password is 20+ characters

### API
- [ ] Helmet.js is configured and running
- [ ] CORS only allows specific origins (not `*`)
- [ ] Rate limiting is on auth endpoints
- [ ] `express.json({ limit: '10kb' })` prevents large payload attacks
- [ ] All user inputs are validated with zod before DB writes
- [ ] File uploads check MIME type (not just extension)
- [ ] Error messages don't leak stack traces in production
- [ ] `NODE_ENV=production` is set

### Auth
- [ ] Email confirmation is ENABLED (prevents fake accounts)
- [ ] JWT expiry is set to 3600 seconds (1 hour)
- [ ] `is_active` check is in `requireAuth` middleware
- [ ] Role is always fetched from the DB, not trusted from JWT claims

### Frontend
- [ ] `NEXT_PUBLIC_` variables contain NO secrets
- [ ] Service role key is never in Next.js code
- [ ] All sensitive pages are behind `middleware.ts` auth check
- [ ] Error boundaries catch rendering crashes gracefully

### Infrastructure
- [ ] All environment variables are set in production (not hardcoded)
- [ ] `.env` files are in `.gitignore`
- [ ] HTTPS is enforced (Railway and Vercel do this by default)
- [ ] Supabase project is NOT on a shared IP (upgrade for production if needed)

---

## 22. Monitoring & Alerting

### Sentry (Error Tracking)

```bash
cd apps/api
pnpm add @sentry/node @sentry/profiling-node
```

Add to top of `app.js`:

```js
const Sentry = require('@sentry/node');

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  integrations: [
    Sentry.httpIntegration(),
    Sentry.expressIntegration(),
  ],
});

app.use(Sentry.requestHandler());
// ... all routes ...
app.use(Sentry.errorHandler());  // Must be AFTER routes, BEFORE your errorHandler
app.use(errorHandler);
```

### Uptime Monitoring

Sign up at **betteruptime.com** or **uptimerobot.com** (both free). Add monitors for:
- `https://api-tuition.up.railway.app/health` — API health check
- `https://yourdomain.com` — frontend

Set alert email/SMS so you know within 1 minute if the app goes down.

### Supabase Dashboard Alerts

In Supabase → **Reports**:
- Watch "Database size" — free tier limit is 500 MB
- Watch "API requests" — free tier is 50,000/month
- Set up alerts in Supabase → **Settings → Alerts**

---

## 23. Database Backup & Recovery

### Supabase Automatic Backups

Supabase Pro plan ($25/month) includes:
- Daily automated backups
- Point-in-time recovery (last 7 days)

### Manual Backup (Free Tier)

```bash
# Install Supabase CLI and login
supabase login

# Link to your project
supabase link --project-ref xyzxyz

# Create a backup
supabase db dump --file backup_$(date +%Y%m%d).sql

# Restore from backup
psql "postgresql://postgres:password@db.xyzxyz.supabase.co:5432/postgres" < backup_20241201.sql
```

### Schedule Weekly Backups (via GitHub Actions)

```yaml
# .github/workflows/backup.yml
name: Weekly Database Backup

on:
  schedule:
    - cron: '0 2 * * 0'  # Every Sunday at 2 AM UTC

jobs:
  backup:
    runs-on: ubuntu-latest
    steps:
      - name: Install Supabase CLI
        run: npm install -g supabase

      - name: Create Backup
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
          DB_URL: ${{ secrets.DATABASE_URL }}
        run: |
          supabase login --token $SUPABASE_ACCESS_TOKEN
          pg_dump "$DB_URL" > backup.sql

      - name: Upload to GitHub Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: db-backup-${{ github.run_number }}
          path: backup.sql
          retention-days: 30
```

---

## 24. Performance Optimization

### Database Query Optimization

```sql
-- Run this monthly to update query planner statistics
ANALYZE;

-- Find slow queries (takes more than 100ms)
SELECT query, mean_exec_time, calls
FROM pg_stat_statements
WHERE mean_exec_time > 100
ORDER BY mean_exec_time DESC
LIMIT 20;

-- Add missing indexes based on slow query results
-- Example: if attendance queries by student + month are slow:
CREATE INDEX CONCURRENTLY idx_attendance_student_month
  ON attendance (student_id, DATE_TRUNC('month', date));
```

### API Response Caching

```js
// apps/api/src/middleware/cache.js
// Simple in-memory cache for list endpoints (replace with Redis in production)

const cache = new Map();

function cacheMiddleware(ttlSeconds = 60) {
  return (req, res, next) => {
    if (req.method !== 'GET') return next();

    const key = `${req.user?.id}:${req.originalUrl}`;
    const cached = cache.get(key);

    if (cached && Date.now() - cached.timestamp < ttlSeconds * 1000) {
      return res.json(cached.data);
    }

    const originalJson = res.json.bind(res);
    res.json = (data) => {
      cache.set(key, { data, timestamp: Date.now() });
      return originalJson(data);
    };

    next();
  };
}

module.exports = { cacheMiddleware };
```

Use on stable endpoints:

```js
router.get('/classes', requireAuth, cacheMiddleware(300), classController.list);
```

### Next.js Performance

```tsx
// Use Next.js Image for all images — prevents layout shift and lazy-loads
import Image from 'next/image';

<Image
  src={student.avatar_url}
  alt={student.full_name}
  width={48}
  height={48}
  className="rounded-full"
/>
```

```tsx
// Use React Suspense for slow data fetches
import { Suspense } from 'react';

<Suspense fallback={<div>Loading students...</div>}>
  <StudentList classId={classId} />
</Suspense>
```

---

## 25. CI/CD Pipeline

### `.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test-api:
    name: Test Node.js API
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: apps/api

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test -- --coverage
        env:
          NODE_ENV: test
          SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          SUPABASE_SERVICE_KEY: ${{ secrets.SUPABASE_SERVICE_KEY }}

      - name: Upload coverage
        uses: codecov/codecov-action@v4

  lint:
    name: Lint & Type Check
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install root deps
        run: npm ci

      - name: Lint API
        run: cd apps/api && npx eslint src/

      - name: Type check web
        run: cd apps/web && npx tsc --noEmit

  deploy-preview:
    name: Deploy Preview
    needs: [test-api, lint]
    runs-on: ubuntu-latest
    if: github.event_name == 'pull_request'

    steps:
      - uses: actions/checkout@v4

      - name: Deploy to Vercel Preview
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          working-directory: apps/web

  deploy-production:
    name: Deploy to Production
    needs: [test-api, lint]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'

    steps:
      - uses: actions/checkout@v4

      - name: Deploy to Vercel Production
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
          working-directory: apps/web
```

### Add GitHub Secrets

In your GitHub repo → **Settings → Secrets → Actions → New repository secret**:

```
SUPABASE_URL              → your Supabase project URL
SUPABASE_SERVICE_KEY      → your Supabase service role key
VERCEL_TOKEN              → from vercel.com/account/tokens
VERCEL_ORG_ID             → from vercel.com/account → your team ID
VERCEL_PROJECT_ID         → from Vercel project settings
```

---

## Quick Reference Card

### Development Commands

```bash
# Start both servers
pnpm dev

# Run only API
cd apps/api && npm run dev

# Run only web
cd apps/web && npm run dev

# Run API tests
cd apps/api && npm test

# Type check web
cd apps/web && npx tsc --noEmit

# Push Supabase migrations
supabase db push
```

### Database Quick Checks

```sql
-- Check all tables and their RLS status
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- Count rows in all tables
SELECT
  relname AS table_name,
  n_live_tup AS row_count
FROM pg_stat_user_tables
ORDER BY n_live_tup DESC;

-- Check all indexes
SELECT indexname, tablename, indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename;
```

### Verify Everything Is Running

```bash
# API health check
curl http://localhost:4000/health

# Test auth (should return 401)
curl http://localhost:4000/api/v1/students

# Check Next.js build compiles without errors
cd apps/web && npm run build
```

---

*Start with Section 3 (Supabase Setup) and Section 4 (Database Migrations) before writing any application code. Getting the database right is the most important step — changing the schema later is painful and breaks existing data.*
