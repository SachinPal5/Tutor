const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function listSalaries({ teacher_id, month, year, status, page = 0, limit = 50 } = {}) {
  const conditions = ['1=1'];
  const params = [];

  if (teacher_id) { params.push(teacher_id); conditions.push(`ts.teacher_id = $${params.length}`); }
  if (month) { params.push(month); conditions.push(`ts.month = $${params.length}`); }
  if (year) { params.push(year); conditions.push(`ts.year = $${params.length}`); }
  if (status) { params.push(status); conditions.push(`ts.status = $${params.length}`); }

  const where = conditions.join(' AND ');
  params.push(limit, page * limit);

  const { rows } = await db.query(
    `SELECT ts.*, u.full_name AS teacher_name, t.subject
     FROM public.teacher_salaries ts
     JOIN public.teachers t ON t.id = ts.teacher_id
     JOIN public.users u ON u.id = t.user_id
     WHERE ${where}
     ORDER BY ts.year DESC, ts.month DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const cp = params.slice(0, params.length - 2);
  const { rows: cr } = await db.query(
    `SELECT COUNT(*) FROM public.teacher_salaries ts WHERE ${where}`, cp
  );

  return { data: rows, total: parseInt(cr[0].count), page, limit };
}

async function getSalary(id) {
  const { rows } = await db.query(
    `SELECT ts.*, u.full_name AS teacher_name
     FROM public.teacher_salaries ts
     JOIN public.teachers t ON t.id = ts.teacher_id
     JOIN public.users u ON u.id = t.user_id
     WHERE ts.id = $1`,
    [id]
  );
  if (!rows[0]) throw new AppError('Salary record not found', 404);
  return rows[0];
}

async function createSalary({ teacher_id, month, year, base_salary, bonus = 0, deductions = 0, notes }) {
  const { rows } = await db.query(
    `INSERT INTO public.teacher_salaries (teacher_id, month, year, base_salary, bonus, deductions, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (teacher_id, month, year) DO UPDATE
       SET base_salary = EXCLUDED.base_salary,
           bonus = EXCLUDED.bonus,
           deductions = EXCLUDED.deductions,
           notes = EXCLUDED.notes,
           updated_at = now()
     RETURNING *`,
    [teacher_id, month, year, base_salary, bonus, deductions, notes || null]
  );
  return rows[0];
}

async function markPaid(id) {
  const { rows } = await db.query(
    `UPDATE public.teacher_salaries
     SET status = 'paid', paid_date = CURRENT_DATE, updated_at = now()
     WHERE id = $1 RETURNING *`,
    [id]
  );
  if (!rows[0]) throw new AppError('Salary record not found', 404);
  return rows[0];
}

async function deleteSalary(id) {
  const { rows } = await db.query(
    'DELETE FROM public.teacher_salaries WHERE id = $1 RETURNING id', [id]
  );
  if (!rows[0]) throw new AppError('Salary record not found', 404);
  return { message: 'Deleted' };
}

module.exports = { listSalaries, getSalary, createSalary, markPaid, deleteSalary };
