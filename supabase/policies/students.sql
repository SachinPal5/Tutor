-- RLS Policies: students.sql
CREATE POLICY "student_read_own"
  ON public.students FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "teacher_read_class_students"
  ON public.students FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.teacher_assignments ta
      JOIN public.teachers t ON t.id = ta.teacher_id
      JOIN public.class_enrollments ce ON ce.class_id = ta.class_id
      WHERE t.user_id = auth.uid()
        AND ce.student_id = students.id
        AND ce.is_active = true
    )
  );

CREATE POLICY "admin_all_students"
  ON public.students FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
