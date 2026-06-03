-- RLS Policies: subjects.sql
CREATE POLICY "admin_all_subjects"
  ON public.subjects FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
