-- RLS Policies: classes.sql
CREATE POLICY "teacher_read_assigned_classes"
  ON public.classes FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.teacher_assignments ta
      JOIN public.teachers t ON t.id = ta.teacher_id
      WHERE t.user_id = auth.uid()
        AND ta.class_id = classes.id
    )
    OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "admin_all_classes"
  ON public.classes FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
