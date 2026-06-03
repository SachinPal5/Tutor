const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function listFees({ page = 0, limit = 20, student_id, status, class_id, month, year } = {}) {
  const offset = page * limit;
  const conditions = ['1=1'];
  const params = [];

  if (student_id) { params.push(student_id); conditions.push(`f.student_id = $${params.length}`); }
  if (status) { params.push(status); conditions.push(`f.status = $${params.length}`); }
  if (class_id) { params.push(class_id); conditions.push(`f.class_id = $${params.length}`); }
  if (month && year) {
    params.push(year, month);
    conditions.push(`EXTRACT(YEAR FROM f.due_date) = $${params.length - 1} AND EXTRACT(MONTH FROM f.due_date) = $${params.length}`);
  }

  const where = conditions.join(' AND ');
  params.push(limit, offset);

  const { rows } = await db.query(
    `SELECT f.*, u.full_name AS student_name, c.name AS class_name
     FROM public.fees f
     JOIN public.students s ON s.id = f.student_id
     JOIN public.users u ON u.id = s.user_id
     LEFT JOIN public.classes c ON c.id = f.class_id
     WHERE ${where}
     ORDER BY f.due_date ASC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const countParams = params.slice(0, params.length - 2);
  const { rows: countRows } = await db.query(
    `SELECT COUNT(*) FROM public.fees f WHERE ${where}`,
    countParams
  );

  return { data: rows, total: parseInt(countRows[0].count), page, limit };
}

async function getPendingFees() {
  const { rows } = await db.query(
    `SELECT f.*, u.full_name AS student_name, c.name AS class_name
     FROM public.fees f
     JOIN public.students s ON s.id = f.student_id
     JOIN public.users u ON u.id = s.user_id
     LEFT JOIN public.classes c ON c.id = f.class_id
     WHERE f.status IN ('pending', 'overdue', 'partial')
     ORDER BY f.due_date ASC`
  );
  return rows;
}

async function getStudentFees(studentId) {
  const { rows } = await db.query(
    `SELECT f.*,
            COALESCE(SUM(fp.amount), 0) AS paid_amount
     FROM public.fees f
     LEFT JOIN public.fee_payments fp ON fp.fee_id = f.id
     WHERE f.student_id = $1
     GROUP BY f.id
     ORDER BY f.due_date DESC`,
    [studentId]
  );
  return rows;
}

async function createFee(data, createdBy) {
  const { student_id, class_id, fee_type, amount, due_date, notes } = data;
  const description = notes || `${fee_type} fee`;
  const { rows } = await db.query(
    `INSERT INTO public.fees (student_id, class_id, fee_type, amount, due_date, description, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [student_id, class_id || null, fee_type, amount, due_date, description, createdBy]
  );
  return rows[0];
}

async function bulkCreateFees(data, createdBy) {
  const { class_id, fee_type, amount, due_date, notes } = data;
  const description = notes || `${fee_type} fee`;

  const { rows: students } = await db.query(
    `SELECT s.id FROM public.students s
     JOIN public.class_enrollments ce ON ce.student_id = s.id
     WHERE ce.class_id = $1 AND ce.is_active = true AND s.is_active = true`,
    [class_id]
  );

  if (students.length === 0) return { created: 0, skipped: 0 };

  let created = 0;
  let skipped = 0;

  for (const s of students) {
    const existing = await db.query(
      `SELECT id FROM public.fees WHERE student_id = $1 AND fee_type = $2 AND due_date = $3`,
      [s.id, fee_type, due_date]
    );
    if (existing.rows[0]) { skipped++; continue; }

    await db.query(
      `INSERT INTO public.fees (student_id, class_id, fee_type, amount, due_date, description, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [s.id, class_id, fee_type, amount, due_date, description, createdBy]
    );
    created++;
  }

  return { created, skipped };
}

async function updateFee(id, updates) {
  const { status, amount, due_date, description } = updates;
  const fields = [];
  const vals = [];
  const map = { status, amount, due_date, description };
  for (const [k, v] of Object.entries(map)) {
    if (v !== undefined) { vals.push(v); fields.push(`${k} = $${vals.length}`); }
  }
  if (!fields.length) throw new AppError('Nothing to update', 400);
  vals.push(id);
  const { rows } = await db.query(
    `UPDATE public.fees SET ${fields.join(', ')} WHERE id = $${vals.length} RETURNING *`,
    vals
  );
  if (!rows[0]) throw new AppError('Fee not found', 404);
  return rows[0];
}

async function getMyFees(userId, { status, page = 0, limit = 50 } = {}) {
  const { rows } = await db.query(
    'SELECT id FROM public.students WHERE user_id = $1',
    [userId]
  );
  if (!rows[0]) return { data: [], total: 0, page, limit };
  return listFees({ student_id: rows[0].id, status, page, limit });
}

async function getTeacherFees(userId, { page = 0, limit = 50, status, class_id } = {}) {
  const { rows: teacherRows } = await db.query(
    'SELECT id FROM public.teachers WHERE user_id = $1', [userId]
  );
  if (!teacherRows[0]) return { data: [], total: 0, page, limit };
  const teacherId = teacherRows[0].id;

  const { rows: classRows } = await db.query(
    'SELECT class_id FROM public.teacher_assignments WHERE teacher_id = $1', [teacherId]
  );
  if (!classRows.length) return { data: [], total: 0, page, limit };

  let classIds = classRows.map(r => r.class_id);

  // If caller filters by specific class, verify teacher owns it
  if (class_id) {
    if (!classIds.includes(class_id)) return { data: [], total: 0, page, limit };
    classIds = [class_id];
  }

  const conditions = ['f.class_id = ANY($1)'];
  const params = [classIds];

  if (status) { params.push(status); conditions.push(`f.status = $${params.length}`); }

  const where = conditions.join(' AND ');
  params.push(limit, page * limit);

  const { rows } = await db.query(
    `SELECT f.*, u.full_name AS student_name, c.name AS class_name
     FROM public.fees f
     JOIN public.students s ON s.id = f.student_id
     JOIN public.users u ON u.id = s.user_id
     LEFT JOIN public.classes c ON c.id = f.class_id
     WHERE ${where}
     ORDER BY f.due_date ASC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const cp = params.slice(0, params.length - 2);
  const { rows: cr } = await db.query(
    `SELECT COUNT(*) FROM public.fees f WHERE ${where}`, cp
  );

  return { data: rows, total: parseInt(cr[0].count), page, limit };
}

module.exports = { listFees, getPendingFees, getStudentFees, getMyFees, getTeacherFees, createFee, bulkCreateFees, updateFee };
