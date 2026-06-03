const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function listEnquiries({ status, page = 0, limit = 20, search = '' } = {}) {
  const conditions = ['1=1'];
  const params = [];

  if (status) { params.push(status); conditions.push(`status = $${params.length}`); }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(name ILIKE $${params.length} OR email ILIKE $${params.length} OR phone ILIKE $${params.length})`);
  }

  const where = conditions.join(' AND ');
  params.push(limit, page * limit);

  const { rows } = await db.query(
    `SELECT * FROM public.enquiries WHERE ${where}
     ORDER BY created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const cp = params.slice(0, params.length - 2);
  const { rows: cr } = await db.query(
    `SELECT COUNT(*) FROM public.enquiries WHERE ${where}`, cp
  );

  return { data: rows, total: parseInt(cr[0].count), page, limit };
}

async function getEnquiry(id) {
  const { rows } = await db.query('SELECT * FROM public.enquiries WHERE id = $1', [id]);
  if (!rows[0]) throw new AppError('Enquiry not found', 404);
  return rows[0];
}

async function createEnquiry({ name, email, phone, class_interest, subject_interest, message, source = 'website' }) {
  const { rows } = await db.query(
    `INSERT INTO public.enquiries (name, email, phone, class_interest, subject_interest, message, source)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [name, email, phone, class_interest || null, subject_interest || null, message || null, source]
  );
  return rows[0];
}

async function updateEnquiry(id, { status, admin_notes }) {
  const { rows } = await db.query(
    `UPDATE public.enquiries
     SET status = COALESCE($2, status),
         admin_notes = COALESCE($3, admin_notes),
         updated_at = now()
     WHERE id = $1 RETURNING *`,
    [id, status || null, admin_notes || null]
  );
  if (!rows[0]) throw new AppError('Enquiry not found', 404);
  return rows[0];
}

async function deleteEnquiry(id) {
  const { rows } = await db.query('DELETE FROM public.enquiries WHERE id = $1 RETURNING id', [id]);
  if (!rows[0]) throw new AppError('Enquiry not found', 404);
  return { message: 'Deleted' };
}

module.exports = { listEnquiries, getEnquiry, createEnquiry, updateEnquiry, deleteEnquiry };
