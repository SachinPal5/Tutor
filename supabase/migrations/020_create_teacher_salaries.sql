CREATE TABLE IF NOT EXISTS public.teacher_salaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
  month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  year INTEGER NOT NULL CHECK (year >= 2020),
  base_salary NUMERIC(10,2) NOT NULL DEFAULT 0,
  bonus NUMERIC(10,2) NOT NULL DEFAULT 0,
  deductions NUMERIC(10,2) NOT NULL DEFAULT 0,
  net_salary NUMERIC(10,2) GENERATED ALWAYS AS (base_salary + bonus - deductions) STORED,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid')),
  paid_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (teacher_id, month, year)
);

CREATE INDEX IF NOT EXISTS idx_teacher_salaries_teacher_id ON public.teacher_salaries(teacher_id);
CREATE INDEX IF NOT EXISTS idx_teacher_salaries_month_year ON public.teacher_salaries(year, month);

CREATE TRIGGER set_teacher_salaries_updated_at
  BEFORE UPDATE ON public.teacher_salaries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE public.teacher_salaries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin full access on teacher_salaries"
  ON public.teacher_salaries FOR ALL
  USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
