const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function listSubjects({ class_id, include_inactive = false } = {}) {
  const conditions = ['1=1'];
  const params = [];

  if (class_id) { params.push(class_id); conditions.push(`s.class_id = $${params.length}`); }
  if (!include_inactive) conditions.push('s.is_active = TRUE');

  const { rows } = await db.query(
    `SELECT s.*, c.name AS class_name,
            COUNT(ch.id) AS chapter_count
     FROM public.subjects s
     JOIN public.classes c ON c.id = s.class_id
     LEFT JOIN public.chapters ch ON ch.subject_id = s.id
     WHERE ${conditions.join(' AND ')}
     GROUP BY s.id, c.name
     ORDER BY s.order_index, s.name`,
    params
  );
  return rows;
}

async function getSubject(id) {
  const { rows } = await db.query(
    `SELECT s.*, c.name AS class_name
     FROM public.subjects s
     JOIN public.classes c ON c.id = s.class_id
     WHERE s.id = $1`,
    [id]
  );
  if (!rows[0]) throw new AppError('Subject not found', 404);
  return rows[0];
}

async function createSubject({ class_id, name, subject_code, order_index }) {
  const { rows } = await db.query(
    `INSERT INTO public.subjects (class_id, name, subject_code, order_index)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [class_id, name, subject_code || null, order_index || 0]
  );
  return rows[0];
}

async function updateSubject(id, { name, subject_code, order_index, is_active }) {
  const fields = [];
  const vals = [];
  const map = { name, subject_code, order_index, is_active };
  for (const [k, v] of Object.entries(map)) {
    if (v !== undefined) { vals.push(v); fields.push(`${k} = $${vals.length}`); }
  }
  if (!fields.length) throw new AppError('Nothing to update', 400);
  vals.push(id);
  const { rows } = await db.query(
    `UPDATE public.subjects SET ${fields.join(', ')} WHERE id = $${vals.length} RETURNING *`,
    vals
  );
  if (!rows[0]) throw new AppError('Subject not found', 404);
  return rows[0];
}

async function deleteSubject(id) {
  const { rows } = await db.query('DELETE FROM public.subjects WHERE id = $1 RETURNING id', [id]);
  if (!rows[0]) throw new AppError('Subject not found', 404);
  return { message: 'Subject deleted' };
}

module.exports = { listSubjects, getSubject, createSubject, updateSubject, deleteSubject };
