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
