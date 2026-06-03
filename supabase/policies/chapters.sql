-- RLS Policies: chapters.sql
CREATE POLICY "admin_all_chapters"
  ON public.chapters FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
