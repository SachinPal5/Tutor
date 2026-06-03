-- RLS Policies: admissions.sql
CREATE POLICY "public_insert_admissions"
  ON public.admissions FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "admin_all_admissions"
  ON public.admissions FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
