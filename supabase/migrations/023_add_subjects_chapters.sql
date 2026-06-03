-- Migration 023: Add subjects, chapters, and resource_links tables
-- Adds Class → Subject → Chapter hierarchy for organized study content

-- Subjects (belong to a class)
CREATE TABLE IF NOT EXISTS public.subjects (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id     UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  name         TEXT NOT NULL CHECK (char_length(name) >= 2 AND char_length(name) <= 100),
  subject_code TEXT CHECK (char_length(subject_code) <= 20),
  order_index  INT NOT NULL DEFAULT 0,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (class_id, name)
);

CREATE INDEX IF NOT EXISTS idx_subjects_class_id ON public.subjects(class_id);

-- Chapters (belong to a subject)
CREATE TABLE IF NOT EXISTS public.chapters (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id  UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  name        TEXT NOT NULL CHECK (char_length(name) >= 2 AND char_length(name) <= 150),
  order_index INT NOT NULL DEFAULT 0,
  description TEXT CHECK (char_length(description) <= 500),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (subject_id, name)
);

CREATE INDEX IF NOT EXISTS idx_chapters_subject_id ON public.chapters(subject_id);

-- Resource links (YouTube playlists, Instagram, Telegram, WhatsApp per chapter)
CREATE TABLE IF NOT EXISTS public.resource_links (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id    UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  subject_id  UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
  chapter_id  UUID REFERENCES public.chapters(id) ON DELETE CASCADE,
  title       TEXT NOT NULL CHECK (char_length(title) >= 2 AND char_length(title) <= 200),
  url         TEXT NOT NULL,
  platform    TEXT NOT NULL CHECK (platform IN ('youtube', 'instagram', 'telegram', 'whatsapp', 'other')),
  description TEXT CHECK (char_length(description) <= 500),
  is_free     BOOLEAN NOT NULL DEFAULT TRUE,
  uploaded_by UUID NOT NULL REFERENCES public.users(id),
  order_index INT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resource_links_chapter_id  ON public.resource_links(chapter_id);
CREATE INDEX IF NOT EXISTS idx_resource_links_subject_id  ON public.resource_links(subject_id);
CREATE INDEX IF NOT EXISTS idx_resource_links_class_id    ON public.resource_links(class_id);

-- Add subject_id and chapter_id to materials
ALTER TABLE public.materials ADD COLUMN IF NOT EXISTS subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL;
ALTER TABLE public.materials ADD COLUMN IF NOT EXISTS chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL;
ALTER TABLE public.materials ADD COLUMN IF NOT EXISTS is_public  BOOLEAN NOT NULL DEFAULT TRUE;

CREATE INDEX IF NOT EXISTS idx_materials_subject_id  ON public.materials(subject_id);
CREATE INDEX IF NOT EXISTS idx_materials_chapter_id  ON public.materials(chapter_id);

-- Add subject_id and chapter_id to lectures
ALTER TABLE public.lectures ADD COLUMN IF NOT EXISTS subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL;
ALTER TABLE public.lectures ADD COLUMN IF NOT EXISTS chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_lectures_subject_id ON public.lectures(subject_id);
CREATE INDEX IF NOT EXISTS idx_lectures_chapter_id ON public.lectures(chapter_id);
