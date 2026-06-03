-- RLS Policies: attendance.sql
CREATE POLICY "student_read_own_attendance"
  ON public.attendance FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = attendance.student_id AND s.user_id = auth.uid()
    )
  );

CREATE POLICY "teacher_manage_class_attendance"
  ON public.attendance FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.teacher_assignments ta
      JOIN public.teachers t ON t.id = ta.teacher_id
      WHERE t.user_id = auth.uid() AND ta.class_id = attendance.class_id
    )
  );

CREATE POLICY "admin_all_attendance"
  ON public.attendance FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
