-- RLS Policies: course_enrollments.sql
CREATE POLICY "student_read_own_course_enrollments"
  ON public.course_enrollments FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.students s
      WHERE s.id = course_enrollments.student_id
        AND s.user_id = auth.uid()
    )
  );

CREATE POLICY "admin_all_course_enrollments"
  ON public.course_enrollments FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
