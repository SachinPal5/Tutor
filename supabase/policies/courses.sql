-- RLS Policies: courses.sql
CREATE POLICY "public_read_published_courses"
  ON public.courses FOR SELECT
  USING (is_published = TRUE);

CREATE POLICY "teacher_read_own_courses"
  ON public.courses FOR SELECT
  USING (created_by = auth.uid());

CREATE POLICY "staff_insert_courses"
  ON public.courses FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "teacher_update_own_courses"
  ON public.courses FOR UPDATE
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "admin_all_courses"
  ON public.courses FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
