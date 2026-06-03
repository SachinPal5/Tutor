-- RLS Policies: fee_payments.sql
CREATE POLICY "admin_all_fee_payments"
  ON public.fee_payments FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
