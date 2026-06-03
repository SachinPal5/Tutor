-- Supabase Storage policy SQL
-- Run this after creating the storage buckets in Supabase.

CREATE POLICY "avatar_upload"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "staff_upload_materials"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'public-materials'
    AND EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "staff_upload_lectures"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'private-lectures'
    AND EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );
