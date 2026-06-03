-- RLS Policies: payments.sql
CREATE POLICY "student_read_own_payments"
  ON public.payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = payments.student_id AND s.user_id = auth.uid()
    )
  );

CREATE POLICY "admin_all_payments"
  ON public.payments FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
