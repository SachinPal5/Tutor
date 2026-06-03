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
