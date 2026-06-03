-- RLS Policies: resource_links.sql
CREATE POLICY "admin_all_resource_links"
  ON public.resource_links FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
