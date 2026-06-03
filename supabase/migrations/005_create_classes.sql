-- Migration 005: classes table

CREATE TABLE public.classes (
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

CREATE INDEX idx_classes_is_active ON public.classes(is_active);
CREATE INDEX idx_classes_academic_year ON public.classes(academic_year);

ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
