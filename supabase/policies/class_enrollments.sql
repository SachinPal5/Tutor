-- RLS Policies: class_enrollments.sql
CREATE POLICY "student_read_own_class_enrollments"
  ON public.class_enrollments FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.students s
      WHERE s.id = class_enrollments.student_id
        AND s.user_id = auth.uid()
    )
  );

CREATE POLICY "teacher_read_own_class_enrollments"
  ON public.class_enrollments FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.teacher_assignments ta
      JOIN public.teachers t ON t.id = ta.teacher_id
      WHERE t.user_id = auth.uid()
        AND ta.class_id = class_enrollments.class_id
    )
  );

CREATE POLICY "admin_all_class_enrollments"
  ON public.class_enrollments FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
