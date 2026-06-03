-- RLS Policies: teacher_assignments.sql
CREATE POLICY "teacher_read_own_assignments"
  ON public.teacher_assignments FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.teachers t
      WHERE t.id = teacher_assignments.teacher_id
        AND t.user_id = auth.uid()
    )
  );

CREATE POLICY "admin_all_teacher_assignments"
  ON public.teacher_assignments FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
