const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function listTeacherAttendance({ teacher_id, from_date, to_date, status, page = 0, limit = 100 } = {}) {
  const conditions = ['1=1'];
  const params = [];

  if (teacher_id) { params.push(teacher_id); conditions.push(`ta.teacher_id = $${params.length}`); }
  if (from_date) { params.push(from_date); conditions.push(`ta.date >= $${params.length}`); }
  if (to_date) { params.push(to_date); conditions.push(`ta.date <= $${params.length}`); }
  if (status) { params.push(status); conditions.push(`ta.status = $${params.length}`); }

  const where = conditions.join(' AND ');
  params.push(limit, page * limit);

  const { rows } = await db.query(
    `SELECT ta.*, u.full_name AS teacher_name, t.subject
     FROM public.teacher_attendance ta
     JOIN public.teachers t ON t.id = ta.teacher_id
     JOIN public.users u ON u.id = t.user_id
     WHERE ${where}
     ORDER BY ta.date DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return rows;
}

async function upsertAttendance({ teacher_id, date, status, notes }) {
  const { rows } = await db.query(
    `INSERT INTO public.teacher_attendance (teacher_id, date, status, notes)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (teacher_id, date) DO UPDATE
       SET status = EXCLUDED.status, notes = EXCLUDED.notes, updated_at = now()
     RETURNING *`,
    [teacher_id, date, status, notes || null]
  );
  return rows[0];
}

async function bulkUpsert(records) {
  return Promise.all(records.map((r) => upsertAttendance(r)));
}

async function deleteAttendance(id) {
  const { rows } = await db.query(
    'DELETE FROM public.teacher_attendance WHERE id = $1 RETURNING id', [id]
  );
  if (!rows[0]) throw new AppError('Record not found', 404);
  return { message: 'Deleted' };
}

async function getTeacherAttendanceSummary(teacher_id, year, month) {
  const { rows } = await db.query(
    `SELECT
       COUNT(*) FILTER (WHERE status = 'present') AS present,
       COUNT(*) FILTER (WHERE status = 'absent') AS absent,
       COUNT(*) FILTER (WHERE status = 'late') AS late,
       COUNT(*) FILTER (WHERE status = 'half_day') AS half_day,
       COUNT(*) AS total
     FROM public.teacher_attendance
     WHERE teacher_id = $1
       AND EXTRACT(YEAR FROM date) = $2
       AND EXTRACT(MONTH FROM date) = $3`,
    [teacher_id, year, month]
  );
  return rows[0];
}

module.exports = { listTeacherAttendance, upsertAttendance, bulkUpsert, deleteAttendance, getTeacherAttendanceSummary };
