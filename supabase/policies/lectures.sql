-- RLS Policies: lectures.sql
CREATE POLICY "student_read_own_lectures"
  ON public.lectures FOR SELECT
  USING (
    (class_id IS NOT NULL AND EXISTS (
      SELECT 1
      FROM public.class_enrollments ce
      JOIN public.students s ON s.id = ce.student_id
      WHERE ce.class_id = lectures.class_id
        AND s.user_id = auth.uid()
        AND ce.is_active = true
    ))
    OR (course_id IS NOT NULL AND EXISTS (
      SELECT 1
      FROM public.course_enrollments ce
      JOIN public.students s ON s.id = ce.student_id
      WHERE ce.course_id = lectures.course_id
        AND s.user_id = auth.uid()
    ))
  );

CREATE POLICY "teacher_read_own_lectures"
  ON public.lectures FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.teacher_assignments ta
      JOIN public.teachers t ON t.id = ta.teacher_id
      WHERE t.user_id = auth.uid()
        AND ta.class_id = lectures.class_id
    )
    OR EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = lectures.course_id
        AND c.created_by = auth.uid()
    )
  );

CREATE POLICY "staff_insert_lectures"
  ON public.lectures FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "admin_all_lectures"
  ON public.lectures FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
