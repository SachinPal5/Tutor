-- RLS Policies: materials.sql
CREATE POLICY "student_read_enrolled_materials"
  ON public.materials FOR SELECT
  USING (
    is_free = TRUE
    AND EXISTS (
      SELECT 1 FROM public.class_enrollments ce
      JOIN public.students s ON s.id = ce.student_id
      WHERE ce.class_id = materials.class_id
        AND s.user_id = auth.uid()
        AND ce.is_active = true
    )
  );

CREATE POLICY "teacher_read_assigned_class_materials"
  ON public.materials FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.teacher_assignments ta
      JOIN public.teachers t ON t.id = ta.teacher_id
      WHERE t.user_id = auth.uid() AND ta.class_id = materials.class_id
    )
  );

CREATE POLICY "staff_insert_materials"
  ON public.materials FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "admin_all_materials"
  ON public.materials FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
