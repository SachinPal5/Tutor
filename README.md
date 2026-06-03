# Tuition Management System

A scalable, production-ready web application for managing students, teachers, courses, attendance, fees, and study materials — built for a real coaching/tuition institute.

**Stack:** Next.js 14 (App Router) · Node.js + Express · Supabase (PostgreSQL + Auth + Storage)

---

## Project Documents

| File | Purpose |
|------|---------|
| `README.md` | Database schema, API list, architecture overview ← you are here |
| `PRODUCTION_GUIDE.md` | Step-by-step setup, all migration SQL, errors & fixes, deployment, CI/CD |
| `ADMIN_TEACHER_PANEL_GUIDE.md` | Full admin & teacher panel — student management, fees, attendance, courses |
| `DATABASE_AND_CONNECTION_GUIDE.md` | How Supabase connects to backend and frontend, auth flow, request lifecycle |
| `STUDENT_EXPERIENCE_GUIDE.md` | UI/UX design, video player, engagement features, mobile-first design |
| `FILE_STRUCTURE.md` | Complete file and folder tree (no code) |
| `SETUP_GUIDE.txt` | What to install first, library list, build order |
| `CLAUDE.md` | Guidance for AI assistants working in this repo |

---

## Quick Start

From the repository root:

```bash
pnpm install
pnpm dev
```

Run only one service:

```bash
cd apps/api && pnpm dev
cd apps/web && pnpm dev
```

Environment notes:
- Backend secrets and Supabase service keys belong in `apps/api/.env`.
- Frontend config uses `NEXT_PUBLIC_API_URL`, typically `http://localhost:4000/api/v1` in development.
- The shared `auth-token` cookie is used for authenticated API requests from the browser.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Project Phases](#2-project-phases)
3. [System Architecture](#3-system-architecture)
4. [Database Design](#4-database-design)
5. [Authentication & Role System](#5-authentication--role-system)
6. [API Design](#6-api-design)
6.1. [Current Implementation Notes](#61-current-implementation-notes)
7. [Folder Structure](#7-folder-structure)
8. [Best Practices](#8-best-practices)
9. [Step-by-Step Roadmap](#9-step-by-step-roadmap)
10. [Common Mistakes to Avoid](#10-common-mistakes-to-avoid)
11. [Real-World Improvements](#11-real-world-improvements)

---

## 1. Project Overview

### What It Does

This system manages an entire tuition/coaching institute digitally:

- **Students** can browse and purchase courses, watch video lectures, download study materials, and see their class schedule.
- **Teachers** can upload materials, record attendance, and manage their assigned classes.
- **Admins** can manage students, teachers, fees, payments, admissions, and the entire institute from a private dashboard.

### Who It Is For

| Role    | What They Do                                                                          |
|---------|---------------------------------------------------------------------------------------|
| Student | View content, buy courses, watch lectures, download materials, check fees & attendance |
| Teacher | Upload materials/lectures, mark attendance — only for their assigned classes           |
| Admin   | Full control: students, teachers, classes, fees, payments, courses, admissions, analytics |

### Tech Stack

| Layer     | Technology                     | Why                                              |
|-----------|--------------------------------|--------------------------------------------------|
| Frontend  | Next.js 14 (App Router)        | SEO-friendly, server components, fast            |
| Backend   | Node.js + Express              | API layer with custom business logic             |
| Database  | Supabase (PostgreSQL)          | Managed Postgres + Auth + Storage + Realtime     |
| Auth      | Supabase Auth                  | Built-in JWT, social login, row-level security   |
| Storage   | Supabase Storage               | PDFs, videos, images in buckets                  |

---

## 2. Project Phases

Build in phases — don't try to build everything at once.

### Phase 1 — Foundation (Weeks 1–2)
> Set up the project skeleton before writing any feature code.

- Set up Supabase project (database, auth, storage)
- Create all database tables and relationships
- Enable Row Level Security (RLS) on all tables
- Set up Next.js and Node.js project structure
- Implement login/signup with role assignment
- Test that roles work (admin sees admin page, student sees student page)

### Phase 2 — Student Portal (Weeks 3–4)
> Build the public-facing side students will use.

- Student registration and profile
- Browse classes and courses
- View free study materials (PDFs, notes)
- Watch free video lectures
- Purchase paid courses (payment integration placeholder)
- Class-wise content organization

### Phase 3 — Teacher & Admin Dashboard (Weeks 5–6)
> Build the private management side.

- Teacher dashboard (only assigned classes visible)
- Upload study materials and lectures per class
- Mark attendance with bulk-mark and individual override
- Admin: add/edit/deactivate students with school name, board, medium
- Admin: create classes, assign teachers, enroll students
- Admit new students (admission workflow)
- Create individual or bulk fees per class
- Record payments (cash, UPI, bank transfer)
- View fee status per student with receipt generation

### Phase 4 — Payments & Notifications (Weeks 7–8)
> Add real money flow and communication.

- Integrate Razorpay or Stripe for course purchases and fee collection
- Email notifications (fee due, admission confirmed, new material uploaded)
- SMS/WhatsApp alerts for attendance and fees

### Phase 5 — Analytics & Scaling (Week 9+)
> Insights and production hardening.

- Admin analytics dashboard (revenue, enrollment trends, attendance rates)
- Student progress tracking
- CDN for video delivery
- Caching with Redis
- Rate limiting on APIs

---

## 3. System Architecture

### How the Three Layers Work Together

```
┌─────────────────────────────────────────────────────────────┐
│                        BROWSER                              │
│                    Next.js Frontend                         │
│         (Pages, Components, Server Components)              │
└────────────────────────┬────────────────────────────────────┘
                         │  HTTP requests (REST API calls)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   Node.js Backend                           │
│              (Express API — /api/v1/...)                    │
│  Controllers → Services → Supabase Client (admin SDK)      │
└────────────────────────┬────────────────────────────────────┘
                         │  SQL queries / Storage SDK
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                        SUPABASE                             │
│  ┌─────────────┐  ┌──────────┐  ┌────────────────────────┐ │
│  │  PostgreSQL │  │   Auth   │  │  Storage (PDFs/Videos) │ │
│  │  (tables,   │  │  (JWT,   │  │  (public/private       │ │
│  │   RLS)      │  │  roles)  │  │   buckets)             │ │
│  └─────────────┘  └──────────┘  └────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Request Flow (Example: Student views a lecture)

1. Student clicks "Watch Lecture" in Next.js
2. Next.js calls `GET /api/v1/lectures/:id` on the Node.js API
3. Node.js verifies the JWT from Supabase Auth (is user logged in? is it a student?)
4. Node.js queries Supabase PostgreSQL for the lecture record
5. Supabase RLS checks: "does this student have access to this lecture?"
6. If yes, returns the video URL from Supabase Storage
7. Next.js displays the video player

---

## 4. Database Design

> This is the most important section. A solid schema prevents rewrites later.

### Overview of Tables

```
auth.users (Supabase)
    │  trigger: handle_new_user
    ▼
users ──────────┬──────────── students ──────────┬── class_enrollments ──┐
                │             (school_name,       │                       │
                │              board, medium)     ├── attendance          ▼
                │                                │                    classes ── teacher_assignments ── teachers
                ├── admissions                   ├── fees ── fee_payments ── payments
                                                 └── course_enrollments
                                                              │
                                                           courses ── lectures
                                                                    ── materials (also linked to classes)
```

**18 tables total** (17 core + 1 added by migration 018 for student school fields)

---

### Table: `users`

Links Supabase Auth users to your application data. Every person (admin, teacher, student) has one row here.

```sql
CREATE TABLE users (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name  TEXT NOT NULL,
  email      TEXT NOT NULL UNIQUE,
  phone      TEXT,
  role       TEXT NOT NULL CHECK (role IN ('admin', 'teacher', 'student')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Why:** Supabase Auth only stores email and password. We need a `users` table to store the role, name, and profile data and to connect auth identity to the rest of the schema.

---

### Table: `students`

Extra details specific to a student (beyond what's in `users`).

```sql
CREATE TABLE students (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  roll_number     TEXT UNIQUE,
  date_of_birth   DATE,

  -- School information (where the student studies, not this tuition)
  school_name     TEXT,                        -- e.g. "DPS Ahmedabad", "St. Xavier's"
  board           TEXT CHECK (board IN ('CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER')),
  medium          TEXT CHECK (medium IN ('English', 'Hindi', 'Gujarati', 'Other')),

  -- Parent / guardian
  parent_name     TEXT,
  parent_phone    TEXT,
  address         TEXT,

  admission_date  DATE DEFAULT CURRENT_DATE,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_students_user_id    ON students(user_id);
CREATE INDEX idx_students_is_active  ON students(is_active);
```

**Why:** Keeps student-specific data separate from `users`. The `school_name` and `board` fields are critical for a tuition center — students come from different schools (DPS, Government, Xavier's) and follow different boards (CBSE vs SSC), which determines what syllabus content they need.

**Migration 018** adds `school_name`, `board`, and `medium` to existing databases:
```sql
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS school_name TEXT;
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS board TEXT
  CHECK (board IN ('CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER'));
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS medium TEXT
  CHECK (medium IN ('English', 'Hindi', 'Gujarati', 'Other'));
```

---

### Table: `teachers`

Extra details specific to a teacher.

```sql
CREATE TABLE teachers (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  subject        TEXT,
  qualification  TEXT,
  joining_date   DATE DEFAULT CURRENT_DATE,
  salary         NUMERIC(10, 2),
  is_active      BOOLEAN DEFAULT TRUE
);
```

**Why:** Stores teacher-specific details like subject expertise and salary, separate from the shared `users` table.

---

### Table: `classes`

Represents a class/batch/grade (e.g., "Class 10 – Batch A", "JEE Advanced 2025").

```sql
CREATE TABLE classes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  grade       TEXT,
  section     TEXT,
  academic_year TEXT,
  description TEXT,
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

**Why:** All content (materials, lectures, attendance) is organized by class. This is the central organizational unit.

---

### Table: `class_enrollments` (Many-to-Many: Students ↔ Classes)

One student can be enrolled in multiple classes. One class has many students.

```sql
CREATE TABLE class_enrollments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  class_id    UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (student_id, class_id)
);

CREATE INDEX idx_class_enrollments_student ON class_enrollments(student_id);
CREATE INDEX idx_class_enrollments_class   ON class_enrollments(class_id);
```

**Why:** Without this table, you can't assign a student to multiple classes or know which students are in a class.

---

### Table: `teacher_assignments` (Many-to-Many: Teachers ↔ Classes)

One teacher can teach multiple classes. One class can have multiple teachers.

```sql
CREATE TABLE teacher_assignments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id  UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  class_id    UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (teacher_id, class_id)
);

CREATE INDEX idx_teacher_assignments_teacher ON teacher_assignments(teacher_id);
CREATE INDEX idx_teacher_assignments_class   ON teacher_assignments(class_id);
```

**Why:** A Maths teacher teaches Class 10 and Class 11. A Science teacher teaches only Class 10. This table captures those assignments.

---

### Table: `materials`

Study materials (PDFs, notes, slides) linked to a class.

```sql
CREATE TABLE materials (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id    UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES users(id),
  title       TEXT NOT NULL,
  description TEXT,
  file_url    TEXT NOT NULL,
  file_type   TEXT CHECK (file_type IN ('pdf', 'doc', 'ppt', 'image', 'other')),
  is_free     BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_materials_class ON materials(class_id);
```

**Why:** Students need organized access to notes per class. Teachers upload these, and the file is stored in Supabase Storage — only the URL is saved here.

---

### Table: `lectures`

Video lectures linked to a class or course.

```sql
CREATE TABLE lectures (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id    UUID REFERENCES classes(id) ON DELETE SET NULL,
  course_id   UUID REFERENCES courses(id) ON DELETE SET NULL,
  uploaded_by UUID NOT NULL REFERENCES users(id),
  title       TEXT NOT NULL,
  description TEXT,
  video_url   TEXT NOT NULL,
  duration_minutes INT,
  is_free     BOOLEAN DEFAULT FALSE,
  order_index INT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  CHECK (class_id IS NOT NULL OR course_id IS NOT NULL)
);

CREATE INDEX idx_lectures_class  ON lectures(class_id);
CREATE INDEX idx_lectures_course ON lectures(course_id);
```

**Why:** Video content is the core learning asset. It can belong to a class (regular lecture) or a course (structured course content). `order_index` controls display order.

---

### Table: `courses`

Structured learning products (free or paid) that students can purchase.

```sql
CREATE TABLE courses (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by    UUID NOT NULL REFERENCES users(id),
  title         TEXT NOT NULL,
  description   TEXT,
  thumbnail_url TEXT,
  price         NUMERIC(10, 2) DEFAULT 0,
  is_free       BOOLEAN DEFAULT FALSE,
  is_published  BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);
```

**Why:** Courses are products. A student purchases a course and gets access to its lectures. `is_published` lets admins draft courses before making them live.

---

### Table: `course_enrollments` (Many-to-Many: Students ↔ Courses)

Tracks which students have access to which courses.

```sql
CREATE TABLE course_enrollments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id     UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  payment_id    UUID REFERENCES payments(id),
  enrolled_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (student_id, course_id)
);

CREATE INDEX idx_course_enrollments_student ON course_enrollments(student_id);
CREATE INDEX idx_course_enrollments_course  ON course_enrollments(course_id);
```

**Why:** A student must be enrolled in a course to access its paid content. `payment_id` links enrollment proof to a payment record.

---

### Table: `attendance`

Daily attendance records per student per class.

```sql
CREATE TABLE attendance (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  class_id   UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  marked_by  UUID NOT NULL REFERENCES users(id),
  date       DATE NOT NULL,
  status     TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
  notes      TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (student_id, class_id, date)
);

CREATE INDEX idx_attendance_student ON attendance(student_id);
CREATE INDEX idx_attendance_class   ON attendance(class_id);
CREATE INDEX idx_attendance_date    ON attendance(date);
```

**Why:** Attendance is one of the most queried operations. The `UNIQUE` constraint prevents duplicate entries for the same student/class/day. Indexes on `date` and `student_id` make monthly reports fast.

---

### Table: `fees`

The fee record assigned to a student for a billing period.

```sql
CREATE TABLE fees (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  class_id    UUID REFERENCES classes(id) ON DELETE SET NULL,
  amount      NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  currency    TEXT NOT NULL DEFAULT 'INR',
  due_date    DATE NOT NULL,
  fee_type    TEXT NOT NULL DEFAULT 'tuition'
              CHECK (fee_type IN ('tuition', 'admission', 'exam', 'material', 'other')),
  description TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending', 'paid', 'overdue', 'partial', 'waived')),
  created_by  UUID NOT NULL REFERENCES users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_fees_student_id  ON fees(student_id);
CREATE INDEX idx_fees_status      ON fees(status);
CREATE INDEX idx_fees_due_date    ON fees(due_date);
-- For "overdue fees this month" query
CREATE INDEX idx_fees_pending_due ON fees(due_date, status) WHERE status = 'pending';
```

**Why:** Tracks what a student owes. `fee_type` distinguishes tuition from admission or exam fees. `status = 'partial'` handles installment payments. Admin can bulk-create one fee for all students in a class with one API call.

---

### Table: `payments`

Records of actual money received against a fee.

```sql
CREATE TABLE payments (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id       UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  amount           NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  currency         TEXT NOT NULL DEFAULT 'INR',
  payment_method   TEXT CHECK (payment_method IN ('cash', 'upi', 'bank_transfer', 'card', 'razorpay', 'stripe')),
  transaction_id   TEXT UNIQUE,       -- from payment gateway
  gateway_order_id TEXT,              -- Razorpay order_id
  gateway_response JSONB,             -- full gateway response for auditing
  status           TEXT NOT NULL DEFAULT 'success'
                   CHECK (status IN ('pending', 'success', 'failed', 'refunded')),
  payment_date     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  received_by      UUID REFERENCES users(id),
  notes            TEXT
);

CREATE INDEX idx_payments_student_id    ON payments(student_id);
CREATE INDEX idx_payments_status        ON payments(status);
CREATE INDEX idx_payments_payment_date  ON payments(payment_date);
```

**Why:** A fee may be paid in installments, so `payments` is separate from `fees`. The `fee_payments` junction table links which payment covers which fee. `gateway_response` stores the full Razorpay/Stripe JSON for disputes.

---

### Table: `fee_payments`

Links a payment to a fee (one fee can have multiple partial payments).

```sql
CREATE TABLE fee_payments (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fee_id     UUID NOT NULL REFERENCES fees(id) ON DELETE RESTRICT,
  payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE RESTRICT,
  amount     NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (fee_id, payment_id)
);

CREATE INDEX idx_fee_payments_fee_id     ON fee_payments(fee_id);
CREATE INDEX idx_fee_payments_payment_id ON fee_payments(payment_id);
```

**Why:** A student may pay ₹1,000 of a ₹2,500 fee today and the rest next week. This table records each partial payment against the fee without modifying the original fee amount.

---

### Table: `admissions`

Manages admission requests from new students before they have an account.

```sql
CREATE TABLE admissions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name       TEXT NOT NULL,
  email           TEXT,
  phone           TEXT NOT NULL,
  date_of_birth   DATE,
  school_name     TEXT,          -- which school they currently attend
  board           TEXT CHECK (board IN ('CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER')),
  medium          TEXT CHECK (medium IN ('English', 'Hindi', 'Gujarati', 'Other')),
  class_applying  TEXT,          -- which class/grade they want to join
  parent_name     TEXT,
  parent_phone    TEXT,
  address         TEXT,
  notes           TEXT,
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'approved', 'rejected', 'waitlisted')),
  reviewed_by     UUID REFERENCES users(id),
  admin_notes     TEXT,
  applied_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at     TIMESTAMPTZ
);

CREATE INDEX idx_admissions_status     ON admissions(status);
CREATE INDEX idx_admissions_applied_at ON admissions(applied_at);
```

**Why:** New students inquire before having an account. The admission form on the public website captures their school, board, and class interest. When approved, admin uses this data to create their `users` and `students` records — school_name and board transfer automatically.

---

### Relationship Summary

| Relationship                   | Type         | Through Table           |
|--------------------------------|--------------|-------------------------|
| Student ↔ Class                | Many-to-Many | `class_enrollments`     |
| Teacher ↔ Class                | Many-to-Many | `teacher_assignments`   |
| Student ↔ Course               | Many-to-Many | `course_enrollments`    |
| Class → Materials              | One-to-Many  | `materials.class_id`    |
| Class/Course → Lectures        | One-to-Many  | `lectures.class_id`     |
| Student → Attendance (daily)   | One-to-Many  | `attendance.student_id` |
| Student → Fees                 | One-to-Many  | `fees.student_id`       |
| Fee ↔ Payment (partial ok)     | Many-to-Many | `fee_payments`          |
| auth.users → public.users      | One-to-One   | trigger (auto)          |

### Admin vs Teacher Permissions

| Feature                    | Admin | Teacher              |
|----------------------------|-------|----------------------|
| Add / edit students        | ✓     | ✗                    |
| View students              | All   | Own classes only     |
| Create classes             | ✓     | ✗                    |
| Assign teachers to classes | ✓     | ✗                    |
| Enroll students in classes | ✓     | ✗                    |
| Mark attendance            | ✓     | Own classes only     |
| Add fees / bulk fees       | ✓     | ✗                    |
| Record payments            | ✓     | ✗                    |
| Upload materials           | ✓     | Own classes only     |
| Upload lectures            | ✓     | Own classes only     |
| Create courses             | ✓     | ✗                    |
| Manage admissions          | ✓     | ✗                    |
| View analytics             | ✓     | ✗                    |

---

## 5. Authentication & Role System

### How Supabase Auth Works

1. User signs up → Supabase creates a record in its internal `auth.users` table
2. Supabase returns a **JWT token** to the frontend
3. Every subsequent API request includes this JWT in the `Authorization: Bearer <token>` header
4. Your Node.js API verifies the JWT using the Supabase secret key
5. The JWT contains the user's `id` — you look up that id in your `users` table to get their role

### Linking Auth to Your `users` Table

When a new user is created, insert into `users` with the same `id`:

```sql
-- Run this as a Supabase database trigger (runs after each auth signup)
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

### Role-Based Access (Node.js Middleware)

```js
// middleware/requireRole.js
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

function requireRole(...allowedRoles) {
  return async (req, res, next) => {
    const token = req.headers.authorization?.split('Bearer ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });

    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return res.status(401).json({ error: 'Invalid token' });

    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!allowedRoles.includes(profile?.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    req.user = { ...user, role: profile.role };
    next();
  };
}

module.exports = requireRole;
```

Usage:

```js
router.get('/admin/students', requireRole('admin'), listStudents);
router.post('/attendance', requireRole('admin', 'teacher'), markAttendance);
router.get('/materials', requireRole('admin', 'teacher', 'student'), getMaterials);
```

### Row Level Security (RLS)

RLS is a PostgreSQL feature that adds security rules at the database level. Even if someone bypasses your API, they cannot read data they shouldn't.

**Enable RLS on every table:**

```sql
ALTER TABLE students     ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials    ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance   ENABLE ROW LEVEL SECURITY;
ALTER TABLE fees         ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments     ENABLE ROW LEVEL SECURITY;
-- ... repeat for all tables
```

**Example RLS Policies:**

```sql
-- Students can only read their own profile
CREATE POLICY "students_read_own"
  ON students FOR SELECT
  USING (user_id = auth.uid());

-- Only admins can insert/update students
CREATE POLICY "admin_manage_students"
  ON students FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Students can only see materials for classes they are enrolled in
CREATE POLICY "students_view_enrolled_materials"
  ON materials FOR SELECT
  USING (
    is_free = TRUE
    OR EXISTS (
      SELECT 1 FROM class_enrollments ce
      JOIN students s ON s.id = ce.student_id
      WHERE ce.class_id = materials.class_id
        AND s.user_id = auth.uid()
    )
  );

-- A teacher can only mark attendance for their assigned classes
CREATE POLICY "teacher_mark_attendance"
  ON attendance FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM teacher_assignments ta
      JOIN teachers t ON t.id = ta.teacher_id
      WHERE ta.class_id = attendance.class_id
        AND t.user_id = auth.uid()
    )
  );
```

---

## 6. API Design

All routes are prefixed with `/api/v1/`.

### Auth

| Method | Endpoint              | Who Can Call | Description                    |
|--------|-----------------------|--------------|--------------------------------|
| POST   | `/auth/signup`        | Public       | Register new user              |
| POST   | `/auth/login`         | Public       | Login, returns JWT             |
| POST   | `/auth/logout`        | Authenticated| Invalidate session             |
| GET    | `/auth/me`            | Authenticated| Get current user profile       |

### Students

| Method | Endpoint                          | Who Can Call           | Description                              |
|--------|-----------------------------------|------------------------|------------------------------------------|
| GET    | `/students`                       | Admin                  | List all students (paginated, searchable)|
| POST   | `/students`                       | Admin                  | Add student (creates auth + DB rows)     |
| GET    | `/students/:id`                   | Admin, Teacher (class) | Full student profile                     |
| PUT    | `/students/:id`                   | Admin                  | Update student (incl. school_name, board)|
| DELETE | `/students/:id`                   | Admin                  | Soft-deactivate (is_active = false)      |
| GET    | `/students/:id/classes`           | Admin, Teacher         | Classes this student is enrolled in      |
| GET    | `/students/:id/attendance-summary`| Admin, Teacher         | Monthly attendance % per class           |
| GET    | `/students/:id/fee-summary`       | Admin                  | Total owed, paid, pending, overdue       |

### Classes

| Method | Endpoint                             | Who Can Call           | Description                           |
|--------|--------------------------------------|------------------------|---------------------------------------|
| GET    | `/classes`                           | Admin, Teacher         | Admin: all. Teacher: assigned only    |
| POST   | `/classes`                           | Admin                  | Create a class/batch                  |
| GET    | `/classes/:id`                       | Admin, Teacher         | Class detail with student + teacher count |
| PUT    | `/classes/:id`                       | Admin                  | Update class details                  |
| GET    | `/classes/:id/students`              | Admin, Teacher         | Students enrolled in this class       |
| GET    | `/classes/:id/teachers`              | Admin                  | Teachers assigned to this class       |
| POST   | `/classes/:id/enroll`                | Admin                  | Enroll a student in this class        |
| DELETE | `/classes/:id/enroll/:studentId`     | Admin                  | Remove student from class             |
| POST   | `/classes/:id/assign-teacher`        | Admin                  | Assign a teacher to this class        |
| DELETE | `/classes/:id/assign-teacher/:tid`   | Admin                  | Remove teacher from class             |

### Attendance

| Method | Endpoint                         | Who Can Call           | Description                                  |
|--------|----------------------------------|------------------------|----------------------------------------------|
| POST   | `/attendance/mark`               | Admin, Teacher         | Bulk mark (upsert) for a class on a date     |
| POST   | `/attendance/mark-single`        | Admin, Teacher         | Correct one student's attendance             |
| GET    | `/attendance?class_id=&date=`    | Admin, Teacher         | All records for a class on a date            |
| GET    | `/attendance/student/:id`        | Admin, Teacher, Student| Student's history (own only for student)     |
| GET    | `/attendance/report/:classId`    | Admin, Teacher         | Monthly summary table with % per student     |

### Materials

| Method | Endpoint              | Who Can Call           | Description                      |
|--------|-----------------------|------------------------|----------------------------------|
| GET    | `/materials`          | All (RLS filtered)     | Materials for enrolled classes   |
| POST   | `/materials`          | Admin, Teacher         | Upload to Supabase Storage       |
| DELETE | `/materials/:id`      | Admin, uploader        | Delete file + DB row             |

### Lectures

| Method | Endpoint                     | Who Can Call           | Description                        |
|--------|------------------------------|------------------------|------------------------------------|
| GET    | `/lectures`                  | All (RLS filtered)     | Lectures for enrolled classes/courses|
| POST   | `/lectures`                  | Admin, Teacher         | Add lecture with video URL         |
| PUT    | `/lectures/:id`              | Admin, Teacher         | Update title, description, order   |
| DELETE | `/lectures/:id`              | Admin                  | Delete lecture                     |
| GET    | `/lectures/:id/signed-url`   | Enrolled student       | 1-hour signed URL for private video|

### Courses

| Method | Endpoint                    | Who Can Call     | Description                        |
|--------|-----------------------------|------------------|------------------------------------|
| GET    | `/courses`                  | Public           | List published courses             |
| POST   | `/courses`                  | Admin            | Create course (draft by default)   |
| PUT    | `/courses/:id`              | Admin            | Update course details              |
| PUT    | `/courses/:id/publish`      | Admin            | Make course live for students      |
| POST   | `/courses/:id/enroll`       | Admin, Student   | Enroll student in course           |
| GET    | `/courses/:id/lectures`     | Enrolled student | Course curriculum with lock status |
| POST   | `/courses/:id/lectures`     | Admin, Teacher   | Add lecture to course              |

### Fees & Payments

| Method | Endpoint                    | Who Can Call | Description                                         |
|--------|-----------------------------|--------------|-----------------------------------------------------|
| GET    | `/fees`                     | Admin        | All fees (filter by student, class, status, month)  |
| POST   | `/fees`                     | Admin        | Create single fee for one student                   |
| POST   | `/fees/bulk-create`         | Admin        | Create fee for all active students in a class       |
| PUT    | `/fees/:id`                 | Admin        | Edit fee or mark as waived                          |
| GET    | `/fees/pending`             | Admin        | All pending + overdue fees (sorted by due date)     |
| GET    | `/fees/student/:id`         | Admin        | All fees for one student with payment history       |
| POST   | `/payments`                 | Admin        | Record payment — updates fee status automatically   |
| GET    | `/payments`                 | Admin        | Payment history (filter by student, month, method)  |
| GET    | `/payments/receipt/:id`     | Admin        | Payment details formatted for receipt               |

### Admissions

| Method | Endpoint              | Who Can Call | Description                                            |
|--------|-----------------------|--------------|--------------------------------------------------------|
| POST   | `/admissions`         | Public       | Submit admission form (school_name, board captured)    |
| GET    | `/admissions`         | Admin        | List all with status filter                            |
| GET    | `/admissions/:id`     | Admin        | Full admission detail                                  |
| PUT    | `/admissions/:id`     | Admin        | Approve / reject / waitlist                            |

---

## 6.1 Current Implementation Notes

### Backend
- `apps/api/src/app.js` sets up Express, CORS, Helmet, JSON body parsing, uploads, health checks, and mounts `/api/v1`.
- `apps/api/src/routes/index.js` wires all primary routers: auth, students, teachers, classes, materials, lectures, attendance, fees, payments, admissions, and more.
- `apps/api/src/routes/materials.routes.js` exposes `GET /materials/public` for public library content, while the authenticated `/materials` routes remain protected by role middleware.
- `apps/api/src/controllers/materials.controller.js` uses `listPublicMaterials()` in `apps/api/src/services/materials.service.js` to return only `is_public = true` content.

### Frontend
- `apps/web/lib/api.ts` creates a shared Axios instance that attaches the browser `auth-token` cookie to authenticated requests and redirects to login on 401.
- `apps/web/app/(public)/study/page.tsx` loads the same shared backend material source using `/materials/public?limit=6` so public study content and student library content stay in sync.
- `apps/web/middleware.ts` protects private paths by decoding the JWT role claim from `auth-token` and redirecting users to the right login page for staff or students.
- `apps/web/hooks/useAuth.ts` reads the JWT payload from cookie and exposes user role and logout behavior.
- Shared UI primitives live under `apps/web/components/ui` and follow a reusable component pattern similar to shadcn-style design.

### Material sync
- Study materials are stored in one source of truth: the `materials` table.
- Public access is implemented via the `is_public` flag, not by duplicating records.
- This ensures content created once can be served as public library material or restricted to enrolled students depending on the record flags.

### Key libraries
- Frontend: `next`, `react`, `tailwindcss`, `axios`, `lucide-react`, `react-hook-form`, `zod`, `sonner`.
- Backend: `express`, `cors`, `helmet`, `jsonwebtoken`, `multer`, `pg`, `uuid`, `winston`, `joi`.

---

## 7. Folder Structure

```
tuition-system/
│
├── apps/
│   ├── web/                          # Next.js Frontend
│   │   ├── app/
│   │   │   ├── (public)/             # Public routes (no auth)
│   │   │   │   ├── page.tsx          # Landing page
│   │   │   │   ├── courses/page.tsx  # Browse courses
│   │   │   │   └── auth/
│   │   │   │       ├── login/page.tsx
│   │   │   │       └── signup/page.tsx
│   │   │   ├── (student)/            # Student private routes
│   │   │   │   ├── dashboard/page.tsx
│   │   │   │   ├── classes/page.tsx
│   │   │   │   ├── materials/page.tsx
│   │   │   │   └── lectures/page.tsx
│   │   │   └── (admin)/              # Admin/Teacher private routes
│   │   │       ├── dashboard/page.tsx
│   │   │       ├── students/page.tsx
│   │   │       ├── attendance/page.tsx
│   │   │       ├── fees/page.tsx
│   │   │       └── admissions/page.tsx
│   │   ├── components/
│   │   │   ├── ui/                   # Reusable UI (Button, Modal, Table)
│   │   │   ├── layout/               # Navbar, Sidebar, Footer
│   │   │   └── features/             # Feature-specific components
│   │   ├── lib/
│   │   │   ├── supabase.ts           # Supabase client
│   │   │   └── api.ts                # Axios/fetch wrapper for API calls
│   │   └── middleware.ts             # Route protection middleware
│   │
│   └── api/                          # Node.js Backend
│       ├── src/
│       │   ├── controllers/          # Handle HTTP req/res
│       │   │   ├── students.controller.js
│       │   │   ├── attendance.controller.js
│       │   │   ├── fees.controller.js
│       │   │   └── courses.controller.js
│       │   ├── services/             # Business logic
│       │   │   ├── students.service.js
│       │   │   ├── attendance.service.js
│       │   │   └── fees.service.js
│       │   ├── routes/               # Express route definitions
│       │   │   ├── auth.routes.js
│       │   │   ├── students.routes.js
│       │   │   └── index.js
│       │   ├── middleware/
│       │   │   ├── requireRole.js    # Role-based auth guard
│       │   │   ├── validate.js       # Request body validation
│       │   │   └── errorHandler.js   # Global error handler
│       │   ├── lib/
│       │   │   └── supabase.js       # Supabase admin client
│       │   └── app.js                # Express app setup
│       ├── .env
│       └── package.json
│
├── packages/
│   └── shared/                       # Shared TypeScript types
│       └── types/
│           ├── user.ts
│           ├── student.ts
│           └── course.ts
│
├── supabase/
│   ├── migrations/                   # SQL migration files (versioned)
│   │   ├── 001_create_users.sql
│   │   ├── 002_create_students.sql
│   │   └── ...
│   └── seed.sql                      # Sample data for development
│
└── README.md
```

---

## 8. Best Practices

### Security

- **Always enable RLS** on every Supabase table. Never rely on API-only protection.
- **Validate all inputs** in the Node.js API before touching the database (use `zod` or `joi`).
- **Never expose** the Supabase service key on the frontend. It goes only in your Node.js backend `.env`.
- Use **HTTPS everywhere** — Supabase provides this by default.
- **Sanitize file uploads** — check MIME type and file size before accepting uploads.

```js
// Example: Validate request body with zod
const { z } = require('zod');

const createStudentSchema = z.object({
  full_name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  date_of_birth: z.string().datetime().optional(),
});
```

### Performance

- **Add indexes** on all foreign key columns (already shown in schema above).
- **Paginate all list endpoints** — never return all rows unbounded.

```js
// Always paginate
const { data } = await supabase
  .from('students')
  .select('*')
  .range(page * limit, (page + 1) * limit - 1);
```

- **Select only needed columns** — avoid `SELECT *` in production.
- Add a **composite index** on `attendance(student_id, date)` for monthly report queries.

### File Storage

- Store files in **Supabase Storage buckets**, never as BLOBs in the database.
- Use **two buckets**: `public-materials` (free PDFs, anyone can read) and `private-lectures` (paid, signed URLs only).
- Generate **signed URLs** for private content with short expiry:

```js
const { data } = await supabase.storage
  .from('private-lectures')
  .createSignedUrl(`lectures/${lectureId}.mp4`, 3600); // 1-hour expiry
```

### Clean Architecture

Follow this layer pattern in Node.js:

```
Route → Controller → Service → Supabase Query
```

- **Route**: just defines the URL and which controller handles it
- **Controller**: reads `req`, calls service, sends `res`
- **Service**: contains all business logic (e.g., "when a student enrolls, also create a fee record")
- Never write Supabase queries directly inside controllers

---

## 9. GitHub & Deployment

### GitHub Actions
- CI is configured in `.github/workflows/ci.yml`.
- It installs dependencies with `pnpm install --frozen-lockfile` and runs the backend tests and frontend build.
- Add repository secrets in GitHub for:
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_KEY`
  - `JWT_SECRET`

### Deployment Notes
- This repo uses a pnpm workspace. Run all installs from the root with `pnpm install`.
- The backend uses `apps/api` and the frontend uses `apps/web`.
- Use the app-level env examples:
  - `apps/api/.env.example`
  - `apps/web/.env.example`

### Recommended Deploy Target
- For the frontend, deploy `apps/web` to Vercel, Netlify, or any Node-compatible platform.
- For the backend, deploy `apps/api` to Render, Railway, Fly.io, or another Node host.
- Keep the Supabase service key secret and only store it in the backend environment.

---

## 10. Step-by-Step Roadmap

### Week 1 — Project Setup
- [ ] Create Supabase project
- [ ] Run all SQL migrations (create tables, enable RLS)
- [ ] Initialize Next.js app and Node.js API
- [ ] Connect both to Supabase
- [ ] Set up `.env` files

### Week 2 — Authentication
- [ ] Implement signup/login with Supabase Auth
- [ ] Create the `on_auth_user_created` trigger
- [ ] Build `requireRole` middleware in Node.js
- [ ] Protect frontend routes by role in Next.js middleware
- [ ] Test: admin, teacher, and student accounts all work

### Week 3 — Student Portal (Part 1)
- [ ] Student profile page
- [ ] View enrolled classes
- [ ] Browse and view free study materials

### Week 4 — Student Portal (Part 2)
- [ ] Browse published courses
- [ ] Watch free lectures
- [ ] Enroll in a free course
- [ ] Restrict paid content

### Week 5 — Teacher Dashboard
- [ ] Teacher sees only their assigned classes
- [ ] Upload study materials (PDF → Supabase Storage → URL stored in DB)
- [ ] Upload lecture with title, description, video URL, duration
- [ ] Mark attendance (bulk mark all + override individuals)
- [ ] View attendance report for their classes

### Week 6 — Admin Dashboard
- [ ] Add student with school_name, board, medium, parent info
- [ ] Add teacher with subject, qualification, salary
- [ ] Create classes (grade, section, academic year)
- [ ] Assign teachers to classes, enroll students in classes
- [ ] Review admission requests, approve and auto-create student account
- [ ] Create individual fee per student
- [ ] Create bulk fee for entire class in one click
- [ ] Record payment (cash/UPI/bank) and generate receipt

### Week 7 — Payments
- [ ] Record manual payments (cash/UPI)
- [ ] Integrate Razorpay/Stripe for online payments
- [ ] Link payment to fee record (update `fees.status = 'paid'`)
- [ ] Generate payment receipts

### Week 8 — Notifications
- [ ] Email on admission approval (Resend or Nodemailer)
- [ ] Email/SMS reminder for pending fees (cron job)
- [ ] Notify students when new material is uploaded

### Week 9+ — Analytics & Scaling
- [ ] Admin dashboard charts (revenue, attendance rate, enrollment count)
- [ ] Student progress tracking
- [ ] CDN for video delivery (Cloudflare R2 / Bunny.net)
- [ ] Rate limiting on API endpoints
- [ ] Load testing

---

## 10. Common Mistakes to Avoid

| Mistake                                  | Why It's a Problem                                 | How to Avoid                                   |
|------------------------------------------|----------------------------------------------------|------------------------------------------------|
| Skipping Row Level Security              | Any user can query any table via Supabase client   | Enable RLS before writing any feature code     |
| Storing video files in the database      | Databases are not file servers, kills performance  | Use Supabase Storage or a CDN                  |
| No pagination on list endpoints          | 10,000 students crash your API                     | Always use `.range()` or `LIMIT/OFFSET`        |
| No indexes on foreign keys               | Attendance queries slow down as data grows         | Add indexes when creating tables               |
| Using the service key on the frontend    | Anyone can inspect it and bypass all security      | Keep service key in Node.js backend only       |
| No input validation                      | SQL injection, bad data in DB, crashes             | Validate with `zod` before every DB write      |
| Storing role in JWT claims only          | JWT can be tampered with or role can become stale  | Always verify role from `users` table in DB    |
| One huge "do everything" function        | Hard to test, debug, and maintain                  | Use Controller → Service separation            |
| No `.env` file (hardcoded secrets)       | Credentials leak into version control              | Use `.env` and add it to `.gitignore`          |
| Building UI before the database schema   | Schema changes break all UI code written so far    | Always finalize DB design first                |

---

## 11. Real-World Improvements

### Payments

Integrate **Razorpay** (India) or **Stripe** (global) for:
- Course purchases (student pays → `course_enrollments` created)
- Fee collection (parent pays online → `payments` record created)
- Automatic receipts via email

### Notifications

| Channel | Tool              | Use Case                                      |
|---------|-------------------|-----------------------------------------------|
| Email   | Resend / Nodemailer | Admission approved, fee due, new material  |
| SMS     | Twilio / MSG91    | Attendance alert to parents, fee reminder     |
| In-app  | Supabase Realtime | Live notifications for teachers/admins        |

### Analytics Dashboard

Add charts using **Recharts** or **Chart.js**:
- Monthly revenue (bar chart)
- Enrollment trends (line chart)
- Attendance rate per class (gauge)
- Fee collection rate (pie chart)

### CDN for Video Delivery

Serving videos directly from Supabase Storage is fine for small scale. For production:
- Use **Cloudflare R2** + Stream for video hosting and adaptive bitrate
- Or **Bunny.net** CDN for cost-effective global delivery
- This reduces latency and Supabase egress costs

### Scaling Ideas

- **Caching**: Cache class lists and course catalogs in Redis (they don't change often)
- **Background jobs**: Use BullMQ or Supabase Edge Functions for sending emails and generating reports
- **Multi-tenant**: If you run multiple institutes, add a `tenant_id` to every table and filter all queries by it
- **Audit log**: Add an `audit_logs` table to track who changed what and when (critical for fee/payment disputes)

---

## Getting Started (Quick Reference)

```bash
# 1. Clone the repo
git clone <repo-url>
cd tuition-system

# 2. Set up environment variables
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
# Fill in your Supabase URL, anon key, and service key

# 3. Run Supabase migrations
# Paste each file from supabase/migrations/ into the Supabase SQL editor

# 4. Install dependencies
cd apps/api && npm install
cd ../web && npm install

# 5. Start development servers
# Terminal 1:
cd apps/api && npm run dev   # http://localhost:4000

# Terminal 2:
cd apps/web && npm run dev   # http://localhost:3000
```

---

## Environment Variables

### `apps/api/.env`

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key     # Never expose this
PORT=4000
NODE_ENV=development
```

### `apps/web/.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

---

---

## Reference Files

| File | Read When |
|------|-----------|
| `PRODUCTION_GUIDE.md` | Setting up Supabase, running migrations, deployment, errors |
| `ADMIN_TEACHER_PANEL_GUIDE.md` | Building admin student management, fees, attendance, courses |
| `DATABASE_AND_CONNECTION_GUIDE.md` | Understanding how frontend ↔ backend ↔ Supabase connect |
| `STUDENT_EXPERIENCE_GUIDE.md` | Making the student portal attractive and engaging |
| `SETUP_GUIDE.txt` | What to install and in what order before writing code |
| `FILE_STRUCTURE.md` | Complete file tree for the entire project |

---

*Build the database first. Write the API second. Build the UI last. This order saves you from rewriting everything twice.*
