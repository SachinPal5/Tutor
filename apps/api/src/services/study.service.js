const db = require('../lib/db');

// Returns all active classes (for the public study page class selector)
async function getPublicClasses() {
  const { rows } = await db.query(
    `SELECT id, name, grade, section, academic_year, medium, description
     FROM public.classes
     WHERE is_active = TRUE
     ORDER BY grade, name`
  );
  return rows;
}

// Returns subjects with chapters for a class (full tree, free content only)
async function getSubjectsWithChapters(classId) {
  const { rows: subjects } = await db.query(
    `SELECT id, name, subject_code, order_index
     FROM public.subjects
     WHERE class_id = $1 AND is_active = TRUE
     ORDER BY order_index, name`,
    [classId]
  );

  if (!subjects.length) return [];

  const subjectIds = subjects.map((s) => s.id);
  const { rows: chapters } = await db.query(
    `SELECT ch.id, ch.subject_id, ch.name, ch.order_index, ch.description,
            (SELECT COUNT(*) FROM public.materials m WHERE m.chapter_id = ch.id AND m.is_public = TRUE)::int AS material_count,
            (SELECT COUNT(*) FROM public.lectures l WHERE l.chapter_id = ch.id AND l.is_free = TRUE)::int AS lecture_count,
            (SELECT COUNT(*) FROM public.resource_links rl WHERE rl.chapter_id = ch.id AND rl.is_free = TRUE)::int AS link_count
     FROM public.chapters ch
     WHERE ch.subject_id = ANY($1)
     ORDER BY ch.order_index, ch.name`,
    [subjectIds]
  );

  return subjects.map((s) => ({
    ...s,
    chapters: chapters.filter((c) => c.subject_id === s.id),
  }));
}

// Returns all free content for a chapter (PDFs, YouTube lectures, resource links)
async function getChapterContent(chapterId) {
  const [{ rows: materials }, { rows: lectures }, { rows: links }] = await Promise.all([
    db.query(
      `SELECT id, title, description, file_url, file_name, file_type, created_at
       FROM public.materials
       WHERE chapter_id = $1 AND is_public = TRUE
       ORDER BY created_at`,
      [chapterId]
    ),
    db.query(
      `SELECT id, title, description, video_url, thumbnail_url, duration_seconds, order_index, created_at
       FROM public.lectures
       WHERE chapter_id = $1 AND is_free = TRUE
       ORDER BY order_index, created_at`,
      [chapterId]
    ),
    db.query(
      `SELECT id, title, url, platform, description, order_index, created_at
       FROM public.resource_links
       WHERE chapter_id = $1 AND is_free = TRUE
       ORDER BY order_index, created_at`,
      [chapterId]
    ),
  ]);

  return { materials, lectures, links };
}

module.exports = { getPublicClasses, getSubjectsWithChapters, getChapterContent };
