const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function listChapters({ subject_id } = {}) {
  const conditions = ['1=1'];
  const params = [];

  if (subject_id) { params.push(subject_id); conditions.push(`ch.subject_id = $${params.length}`); }

  const { rows } = await db.query(
    `SELECT ch.*, s.name AS subject_name, c.name AS class_name,
            (SELECT COUNT(*) FROM public.materials m WHERE m.chapter_id = ch.id AND m.is_public = TRUE) AS material_count,
            (SELECT COUNT(*) FROM public.lectures l WHERE l.chapter_id = ch.id AND l.is_free = TRUE) AS lecture_count,
            (SELECT COUNT(*) FROM public.resource_links rl WHERE rl.chapter_id = ch.id AND rl.is_free = TRUE) AS link_count
     FROM public.chapters ch
     JOIN public.subjects s ON s.id = ch.subject_id
     JOIN public.classes c ON c.id = s.class_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY ch.order_index, ch.name`,
    params
  );
  return rows;
}

async function getChapter(id) {
  const { rows } = await db.query(
    `SELECT ch.*, s.name AS subject_name, c.name AS class_name
     FROM public.chapters ch
     JOIN public.subjects s ON s.id = ch.subject_id
     JOIN public.classes c ON c.id = s.class_id
     WHERE ch.id = $1`,
    [id]
  );
  if (!rows[0]) throw new AppError('Chapter not found', 404);
  return rows[0];
}

async function createChapter({ subject_id, name, description, order_index }) {
  const { rows } = await db.query(
    `INSERT INTO public.chapters (subject_id, name, description, order_index)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [subject_id, name, description || null, order_index || 0]
  );
  return rows[0];
}

async function updateChapter(id, { name, description, order_index }) {
  const fields = [];
  const vals = [];
  const map = { name, description, order_index };
  for (const [k, v] of Object.entries(map)) {
    if (v !== undefined) { vals.push(v); fields.push(`${k} = $${vals.length}`); }
  }
  if (!fields.length) throw new AppError('Nothing to update', 400);
  vals.push(id);
  const { rows } = await db.query(
    `UPDATE public.chapters SET ${fields.join(', ')} WHERE id = $${vals.length} RETURNING *`,
    vals
  );
  if (!rows[0]) throw new AppError('Chapter not found', 404);
  return rows[0];
}

async function deleteChapter(id) {
  const { rows } = await db.query('DELETE FROM public.chapters WHERE id = $1 RETURNING id', [id]);
  if (!rows[0]) throw new AppError('Chapter not found', 404);
  return { message: 'Chapter deleted' };
}

module.exports = { listChapters, getChapter, createChapter, updateChapter, deleteChapter };
