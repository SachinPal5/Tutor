-- RLS Policies: enquiries.sql
CREATE POLICY "public_insert_enquiries"
  ON public.enquiries FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "admin_all_enquiries"
  ON public.enquiries FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
