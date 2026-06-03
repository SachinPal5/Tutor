-- RLS Policies: teacher_salaries.sql
CREATE POLICY "admin_all_teacher_salaries"
  ON public.teacher_salaries FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
