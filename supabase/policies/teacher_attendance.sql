-- RLS Policies: teacher_attendance.sql
CREATE POLICY "admin_all_teacher_attendance"
  ON public.teacher_attendance FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
