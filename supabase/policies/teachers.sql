-- RLS Policies: teachers.sql
CREATE POLICY "teacher_read_own"
  ON public.teachers FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "teacher_update_own"
  ON public.teachers FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "admin_all_teachers"
  ON public.teachers FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
