-- RLS Policies: fees.sql
CREATE POLICY "student_read_own_fees"
  ON public.fees FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = fees.student_id AND s.user_id = auth.uid()
    )
  );

CREATE POLICY "admin_all_fees"
  ON public.fees FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
