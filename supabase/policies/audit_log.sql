-- RLS Policies: audit_log.sql
CREATE POLICY "admin_all_audit_log"
  ON public.audit_log FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
