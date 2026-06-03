const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function listAdmissions({ page = 0, limit = 20, status, search = '' } = {}) {
  const offset = page * limit;
  const conditions = ['1=1'];
  const params = [];

  if (status) { params.push(status); conditions.push(`a.status = $${params.length}`); }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(a.full_name ILIKE $${params.length} OR a.email ILIKE $${params.length} OR a.phone ILIKE $${params.length})`);
  }

  const where = conditions.join(' AND ');
  params.push(limit, offset);

  const { rows } = await db.query(
    `SELECT a.*, u.full_name AS reviewed_by_name
     FROM public.admissions a
     LEFT JOIN public.users u ON u.id = a.reviewed_by
     WHERE ${where}
     ORDER BY a.applied_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const countParams = params.slice(0, params.length - 2);
  const { rows: countRows } = await db.query(
    `SELECT COUNT(*) FROM public.admissions a WHERE ${where}`,
    countParams
  );

  return { data: rows, total: parseInt(countRows[0].count), page, limit };
}

async function getAdmission(id) {
  const { rows } = await db.query(
    `SELECT a.*, u.full_name AS reviewed_by_name
     FROM public.admissions a
     LEFT JOIN public.users u ON u.id = a.reviewed_by
     WHERE a.id = $1`,
    [id]
  );
  if (!rows[0]) throw new AppError('Admission not found', 404);
  return rows[0];
}

async function createAdmission(data) {
  const { full_name, email, phone, date_of_birth, parent_name, parent_phone,
    address, school_name, board, medium, class_interested, message } = data;

  const { rows } = await db.query(
    `INSERT INTO public.admissions (full_name, email, phone, date_of_birth, parent_name, parent_phone, address, class_applying, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
    [full_name, email || null, phone, date_of_birth || null, parent_name || null, parent_phone || null,
     address || null, class_interested || null, message || null]
  );
  return rows[0];
}

async function reviewAdmission(id, { status, admin_notes }, reviewedBy) {
  if (!['approved', 'rejected', 'waitlisted'].includes(status)) {
    throw new AppError('Invalid status. Must be approved, rejected, or waitlisted', 400);
  }

  const { rows } = await db.query(
    `UPDATE public.admissions
     SET status = $1, admin_notes = $2, reviewed_by = $3, reviewed_at = NOW()
     WHERE id = $4 RETURNING *`,
    [status, admin_notes || null, reviewedBy, id]
  );
  if (!rows[0]) throw new AppError('Admission not found', 404);
  return rows[0];
}

module.exports = { listAdmissions, getAdmission, createAdmission, reviewAdmission };
