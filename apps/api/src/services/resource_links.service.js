const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function listResourceLinks({ chapter_id, subject_id, class_id, is_free } = {}) {
  const conditions = ['1=1'];
  const params = [];

  if (chapter_id) { params.push(chapter_id); conditions.push(`rl.chapter_id = $${params.length}`); }
  if (subject_id) { params.push(subject_id); conditions.push(`rl.subject_id = $${params.length}`); }
  if (class_id)   { params.push(class_id);   conditions.push(`rl.class_id = $${params.length}`); }
  if (is_free !== undefined) { params.push(is_free === 'true' || is_free === true); conditions.push(`rl.is_free = $${params.length}`); }

  const { rows } = await db.query(
    `SELECT rl.*, u.full_name AS uploaded_by_name
     FROM public.resource_links rl
     JOIN public.users u ON u.id = rl.uploaded_by
     WHERE ${conditions.join(' AND ')}
     ORDER BY rl.order_index, rl.created_at`,
    params
  );
  return rows;
}

async function createResourceLink({ class_id, subject_id, chapter_id, title, url, platform, description, is_free, order_index }, uploadedBy) {
  if (!chapter_id && !subject_id && !class_id) {
    throw new AppError('At least one of chapter_id, subject_id, or class_id is required', 400);
  }
  const { rows } = await db.query(
    `INSERT INTO public.resource_links (class_id, subject_id, chapter_id, title, url, platform, description, is_free, uploaded_by, order_index)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
    [class_id || null, subject_id || null, chapter_id || null, title, url, platform, description || null,
     is_free !== false, uploadedBy, order_index || 0]
  );
  return rows[0];
}

async function updateResourceLink(id, { title, url, platform, description, is_free, order_index }) {
  const fields = [];
  const vals = [];
  const map = { title, url, platform, description, is_free, order_index };
  for (const [k, v] of Object.entries(map)) {
    if (v !== undefined) { vals.push(v); fields.push(`${k} = $${vals.length}`); }
  }
  if (!fields.length) throw new AppError('Nothing to update', 400);
  vals.push(id);
  const { rows } = await db.query(
    `UPDATE public.resource_links SET ${fields.join(', ')} WHERE id = $${vals.length} RETURNING *`,
    vals
  );
  if (!rows[0]) throw new AppError('Resource link not found', 404);
  return rows[0];
}

async function deleteResourceLink(id) {
  const { rows } = await db.query('DELETE FROM public.resource_links WHERE id = $1 RETURNING id', [id]);
  if (!rows[0]) throw new AppError('Resource link not found', 404);
  return { message: 'Resource link deleted' };
}

module.exports = { listResourceLinks, createResourceLink, updateResourceLink, deleteResourceLink };
