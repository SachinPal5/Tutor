ALTER TABLE public.classes
  ADD COLUMN IF NOT EXISTS medium TEXT CHECK (medium IN ('English', 'Hindi', 'Gujarati', 'Other'));
