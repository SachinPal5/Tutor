const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function markAttendance({ class_id, date, records, markedBy }) {
  if (records.length === 0) throw new AppError('No records provided', 400);

  const values = records.map((r, i) => {
    const base = i * 5;
    return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5})`;
  });

  const params = records.flatMap(r => [r.student_id, class_id, markedBy, date, r.status]);

  await db.query(
    `INSERT INTO public.attendance (student_id, class_id, marked_by, date, status)
     VALUES ${values.join(', ')}
     ON CONFLICT (student_id, class_id, date) DO UPDATE
       SET status = EXCLUDED.status, marked_by = EXCLUDED.marked_by`,
    params
  );

  return { marked: records.length };
}

async function markSingle({ student_id, class_id, date, status, notes, markedBy }) {
  const { rows } = await db.query(
    `INSERT INTO public.attendance (student_id, class_id, marked_by, date, status, notes)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (student_id, class_id, date) DO UPDATE
       SET status = EXCLUDED.status, notes = EXCLUDED.notes, marked_by = EXCLUDED.marked_by
     RETURNING *`,
    [student_id, class_id, markedBy, date, status, notes || null]
  );
  return rows[0];
}

async function getAttendance({ class_id, date, month, year }) {
  const conditions = ['1=1'];
  const params = [];

  if (class_id) {
    params.push(class_id);
    conditions.push(`a.class_id = $${params.length}`);
  }
  if (date) {
    params.push(date);
    conditions.push(`a.date = $${params.length}`);
  } else if (month && year) {
    params.push(year, month);
    conditions.push(`EXTRACT(YEAR FROM a.date) = $${params.length - 1} AND EXTRACT(MONTH FROM a.date) = $${params.length}`);
  }

  const { rows } = await db.query(
    `SELECT a.*, u.full_name AS student_name, s.roll_number
     FROM public.attendance a
     JOIN public.students s ON s.id = a.student_id
     JOIN public.users u ON u.id = s.user_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY a.date DESC, u.full_name`,
    params
  );
  return rows;
}

async function getStudentAttendance(studentId, { class_id, month, year } = {}) {
  const conditions = ['a.student_id = $1'];
  const params = [studentId];

  if (class_id) {
    params.push(class_id);
    conditions.push(`a.class_id = $${params.length}`);
  }
  if (month && year) {
    params.push(year, month);
    conditions.push(`EXTRACT(YEAR FROM a.date) = $${params.length - 1} AND EXTRACT(MONTH FROM a.date) = $${params.length}`);
  }

  const { rows } = await db.query(
    `SELECT a.date, a.status, a.notes, c.name AS class_name
     FROM public.attendance a
     JOIN public.classes c ON c.id = a.class_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY a.date DESC`,
    params
  );
  return rows;
}

async function getClassReport(classId, { month, year }) {
  const params = [classId];
  let dateFilter = '';
  if (month && year) {
    params.push(year, month);
    dateFilter = `AND EXTRACT(YEAR FROM a.date) = $${params.length - 1} AND EXTRACT(MONTH FROM a.date) = $${params.length}`;
  }

  const { rows } = await db.query(
    `SELECT s.id AS student_id, u.full_name, s.roll_number,
            COUNT(*) AS total_days,
            COUNT(*) FILTER (WHERE a.status = 'present') AS present_days,
            COUNT(*) FILTER (WHERE a.status = 'absent') AS absent_days,
            COUNT(*) FILTER (WHERE a.status = 'late') AS late_days,
            ROUND(100.0 * COUNT(*) FILTER (WHERE a.status IN ('present','late')) / NULLIF(COUNT(*), 0), 1) AS attendance_pct
     FROM public.class_enrollments ce
     JOIN public.students s ON s.id = ce.student_id
     JOIN public.users u ON u.id = s.user_id
     LEFT JOIN public.attendance a ON a.student_id = s.id AND a.class_id = $1 ${dateFilter}
     WHERE ce.class_id = $1 AND ce.is_active = true
     GROUP BY s.id, u.full_name, s.roll_number
     ORDER BY u.full_name`,
    params
  );
  return rows;
}

async function getMyAttendance(userId, opts = {}) {
  const { rows } = await db.query(
    'SELECT id FROM public.students WHERE user_id = $1',
    [userId]
  );
  if (!rows[0]) return [];
  return getStudentAttendance(rows[0].id, opts);
}

module.exports = { markAttendance, markSingle, getAttendance, getStudentAttendance, getMyAttendance, getClassReport };
