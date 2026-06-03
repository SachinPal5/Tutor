-- Local development schema (no Supabase Auth dependency)
-- Run: psql -U sachin.p tuition_db -f supabase/migrations/local_schema.sql

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Helper trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Users (standalone, no auth.users dependency for local dev)
CREATE TABLE IF NOT EXISTS public.users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name   TEXT NOT NULL CHECK (char_length(full_name) >= 2 AND char_length(full_name) <= 100),
  email       TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone       TEXT CHECK (phone ~ '^\+?[0-9]{10,15}$'),
  role        TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('admin', 'teacher', 'student')),
  avatar_url  TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Students
CREATE TABLE IF NOT EXISTS public.students (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  roll_number     TEXT UNIQUE,
  date_of_birth   DATE,
  parent_name     TEXT CHECK (char_length(parent_name) <= 100),
  parent_phone    TEXT CHECK (parent_phone ~ '^\+?[0-9]{10,15}$'),
  address         TEXT CHECK (char_length(address) <= 500),
  school_name     TEXT CHECK (char_length(school_name) <= 200),
  board           TEXT CHECK (board IN ('CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER')),
  medium          TEXT CHECK (char_length(medium) <= 50),
  admission_date  DATE NOT NULL DEFAULT CURRENT_DATE,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER students_updated_at
  BEFORE UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_students_user_id ON public.students(user_id);
CREATE INDEX IF NOT EXISTS idx_students_roll_number ON public.students(roll_number) WHERE roll_number IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_students_is_active ON public.students(is_active);

-- Teachers
CREATE TABLE IF NOT EXISTS public.teachers (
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

CREATE INDEX IF NOT EXISTS idx_teachers_user_id ON public.teachers(user_id);
CREATE INDEX IF NOT EXISTS idx_teachers_is_active ON public.teachers(is_active);

-- Classes
CREATE TABLE IF NOT EXISTS public.classes (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           TEXT NOT NULL CHECK (char_length(name) >= 2 AND char_length(name) <= 100),
  grade          TEXT CHECK (char_length(grade) <= 20),
  section        TEXT CHECK (char_length(section) <= 20),
  academic_year  TEXT CHECK (academic_year ~ '^\d{4}-\d{4}$'),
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

CREATE INDEX IF NOT EXISTS idx_classes_is_active ON public.classes(is_active);
CREATE INDEX IF NOT EXISTS idx_classes_academic_year ON public.classes(academic_year);

-- Class Enrollments (students <-> classes)
CREATE TABLE IF NOT EXISTS public.class_enrollments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id    UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  enrolled_by UUID NOT NULL REFERENCES public.users(id),
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (student_id, class_id)
);

CREATE INDEX IF NOT EXISTS idx_class_enrollments_student_id ON public.class_enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_class_enrollments_class_id ON public.class_enrollments(class_id);

-- Teacher Assignments (teachers <-> classes)
CREATE TABLE IF NOT EXISTS public.teacher_assignments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id  UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
  class_id    UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  assigned_by UUID NOT NULL REFERENCES public.users(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (teacher_id, class_id)
);

CREATE INDEX IF NOT EXISTS idx_teacher_assignments_teacher_id ON public.teacher_assignments(teacher_id);
CREATE INDEX IF NOT EXISTS idx_teacher_assignments_class_id ON public.teacher_assignments(class_id);

-- Courses
CREATE TABLE IF NOT EXISTS public.courses (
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

CREATE INDEX IF NOT EXISTS idx_courses_is_published ON public.courses(is_published);

-- Materials
CREATE TABLE IF NOT EXISTS public.materials (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id    UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES public.users(id),
  title       TEXT NOT NULL CHECK (char_length(title) >= 2 AND char_length(title) <= 200),
  description TEXT CHECK (char_length(description) <= 1000),
  file_url    TEXT NOT NULL,
  file_name   TEXT NOT NULL,
  file_size   BIGINT CHECK (file_size > 0),
  file_type   TEXT NOT NULL CHECK (file_type IN ('pdf', 'doc', 'docx', 'ppt', 'pptx', 'image', 'other')),
  is_free     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER materials_updated_at
  BEFORE UPDATE ON public.materials
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_materials_class_id ON public.materials(class_id);

-- Lectures
CREATE TABLE IF NOT EXISTS public.lectures (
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
  CONSTRAINT lecture_must_have_context CHECK (class_id IS NOT NULL OR course_id IS NOT NULL)
);

CREATE TRIGGER lectures_updated_at
  BEFORE UPDATE ON public.lectures
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_lectures_class_id ON public.lectures(class_id);
CREATE INDEX IF NOT EXISTS idx_lectures_course_id ON public.lectures(course_id);

-- Payments
CREATE TABLE IF NOT EXISTS public.payments (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id       UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  amount           NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  currency         TEXT NOT NULL DEFAULT 'INR',
  payment_method   TEXT CHECK (payment_method IN ('cash', 'upi', 'bank_transfer', 'card', 'razorpay', 'stripe')),
  transaction_id   TEXT UNIQUE,
  gateway_order_id TEXT,
  gateway_response JSONB,
  status           TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed', 'refunded')),
  payment_date     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  received_by      UUID REFERENCES public.users(id),
  notes            TEXT CHECK (char_length(notes) <= 500),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_student_id ON public.payments(student_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_payment_date ON public.payments(payment_date);

-- Course Enrollments
CREATE TABLE IF NOT EXISTS public.course_enrollments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id   UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  course_id    UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  payment_id   UUID REFERENCES public.payments(id),
  enrolled_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at   TIMESTAMPTZ,
  UNIQUE (student_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_course_enrollments_student_id ON public.course_enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_course_enrollments_course_id ON public.course_enrollments(course_id);

-- Attendance
CREATE TABLE IF NOT EXISTS public.attendance (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id    UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  marked_by   UUID NOT NULL REFERENCES public.users(id),
  date        DATE NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
  notes       TEXT CHECK (char_length(notes) <= 300),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, class_id, date)
);

CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON public.attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_class_id ON public.attendance(class_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON public.attendance(date);
CREATE INDEX IF NOT EXISTS idx_attendance_class_date ON public.attendance(class_id, date);

-- Fees
CREATE TABLE IF NOT EXISTS public.fees (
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

CREATE INDEX IF NOT EXISTS idx_fees_student_id ON public.fees(student_id);
CREATE INDEX IF NOT EXISTS idx_fees_status ON public.fees(status);
CREATE INDEX IF NOT EXISTS idx_fees_due_date ON public.fees(due_date);

-- Fee Payments (fee <-> payment link)
CREATE TABLE IF NOT EXISTS public.fee_payments (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fee_id     UUID NOT NULL REFERENCES public.fees(id) ON DELETE RESTRICT,
  payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE RESTRICT,
  amount     NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (fee_id, payment_id)
);

CREATE INDEX IF NOT EXISTS idx_fee_payments_fee_id ON public.fee_payments(fee_id);
CREATE INDEX IF NOT EXISTS idx_fee_payments_payment_id ON public.fee_payments(payment_id);

-- Admissions
CREATE TABLE IF NOT EXISTS public.admissions (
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

CREATE INDEX IF NOT EXISTS idx_admissions_status ON public.admissions(status);
CREATE INDEX IF NOT EXISTS idx_admissions_applied_at ON public.admissions(applied_at);

-- Audit Log
CREATE TABLE IF NOT EXISTS public.audit_log (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES public.users(id) ON DELETE SET NULL,
  action      TEXT NOT NULL,
  table_name  TEXT NOT NULL,
  record_id   UUID,
  old_data    JSONB,
  new_data    JSONB,
  ip_address  INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_log_user_id ON public.audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_table_record ON public.audit_log(table_name, record_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON public.audit_log(created_at);

-- Subjects (Class → Subject hierarchy)
CREATE TABLE IF NOT EXISTS public.subjects (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id     UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  name         TEXT NOT NULL CHECK (char_length(name) >= 2 AND char_length(name) <= 100),
  subject_code TEXT CHECK (char_length(subject_code) <= 20),
  order_index  INT NOT NULL DEFAULT 0,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (class_id, name)
);
CREATE INDEX IF NOT EXISTS idx_subjects_class_id ON public.subjects(class_id);

-- Chapters (Subject → Chapter hierarchy)
CREATE TABLE IF NOT EXISTS public.chapters (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id  UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  name        TEXT NOT NULL CHECK (char_length(name) >= 2 AND char_length(name) <= 150),
  order_index INT NOT NULL DEFAULT 0,
  description TEXT CHECK (char_length(description) <= 500),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (subject_id, name)
);
CREATE INDEX IF NOT EXISTS idx_chapters_subject_id ON public.chapters(subject_id);

-- Resource links (YouTube, Instagram, Telegram, WhatsApp per chapter)
CREATE TABLE IF NOT EXISTS public.resource_links (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id    UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  subject_id  UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
  chapter_id  UUID REFERENCES public.chapters(id) ON DELETE CASCADE,
  title       TEXT NOT NULL CHECK (char_length(title) >= 2 AND char_length(title) <= 200),
  url         TEXT NOT NULL,
  platform    TEXT NOT NULL CHECK (platform IN ('youtube', 'instagram', 'telegram', 'whatsapp', 'other')),
  description TEXT CHECK (char_length(description) <= 500),
  is_free     BOOLEAN NOT NULL DEFAULT TRUE,
  uploaded_by UUID NOT NULL REFERENCES public.users(id),
  order_index INT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_resource_links_chapter_id ON public.resource_links(chapter_id);
CREATE INDEX IF NOT EXISTS idx_resource_links_subject_id ON public.resource_links(subject_id);
CREATE INDEX IF NOT EXISTS idx_resource_links_class_id   ON public.resource_links(class_id);

-- Add hierarchy columns to materials
ALTER TABLE public.materials ADD COLUMN IF NOT EXISTS subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL;
ALTER TABLE public.materials ADD COLUMN IF NOT EXISTS chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL;
ALTER TABLE public.materials ADD COLUMN IF NOT EXISTS is_public  BOOLEAN NOT NULL DEFAULT TRUE;

-- Add hierarchy columns to lectures
ALTER TABLE public.lectures ADD COLUMN IF NOT EXISTS subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL;
ALTER TABLE public.lectures ADD COLUMN IF NOT EXISTS chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL;
