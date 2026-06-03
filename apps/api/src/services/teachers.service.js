const bcrypt = require('bcryptjs');
const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function listTeachers({ page = 0, limit = 20, search = '', isActive } = {}) {
  const offset = page * limit;
  const conditions = ['1=1'];
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(u.full_name ILIKE $${params.length} OR u.email ILIKE $${params.length} OR t.subject ILIKE $${params.length})`);
  }
  if (isActive !== undefined) {
    params.push(isActive);
    conditions.push(`t.is_active = $${params.length}`);
  }

  const where = conditions.join(' AND ');
  params.push(limit, offset);

  const { rows } = await db.query(
    `SELECT t.id, t.subject, t.qualification, t.joining_date, t.salary, t.is_active, t.created_at,
            u.id AS user_id, u.full_name, u.email, u.phone, u.avatar_url
     FROM public.teachers t
     JOIN public.users u ON u.id = t.user_id
     WHERE ${where}
     ORDER BY t.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const countParams = params.slice(0, params.length - 2);
  const { rows: countRows } = await db.query(
    `SELECT COUNT(*) FROM public.teachers t JOIN public.users u ON u.id = t.user_id WHERE ${where}`,
    countParams
  );

  return { data: rows, total: parseInt(countRows[0].count), page, limit };
}

async function getTeacher(id) {
  const { rows } = await db.query(
    `SELECT t.*, u.full_name, u.email, u.phone, u.avatar_url, u.role
     FROM public.teachers t
     JOIN public.users u ON u.id = t.user_id
     WHERE t.id = $1`,
    [id]
  );
  if (!rows[0]) throw new AppError('Teacher not found', 404);
  return rows[0];
}

async function createTeacher({ full_name, email, phone, subject_specialization, qualification, joining_date, salary }) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const existing = await client.query('SELECT id FROM public.users WHERE email = $1', [email]);
    if (existing.rows[0]) throw new AppError('Email already in use', 409);

    const hash = await bcrypt.hash('ChangeMe@123', 12);
    const { rows: userRows } = await client.query(
      `INSERT INTO public.users (full_name, email, password_hash, phone, role)
       VALUES ($1, $2, $3, $4, 'teacher') RETURNING id`,
      [full_name, email, hash, phone]
    );
    const userId = userRows[0].id;

    const { rows: teacherRows } = await client.query(
      `INSERT INTO public.teachers (user_id, subject, qualification, joining_date, salary)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [userId, subject_specialization || null, qualification || null, joining_date || new Date().toISOString().slice(0, 10), salary || null]
    );

    await client.query('COMMIT');
    return { ...teacherRows[0], full_name, email, phone };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function updateTeacher(id, updates) {
  const { full_name, phone, avatar_url, subject_specialization, qualification, joining_date, salary, is_active } = updates;
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const result = await client.query('SELECT user_id FROM public.teachers WHERE id = $1', [id]);
    if (!result.rows[0]) throw new AppError('Teacher not found', 404);
    const userId = result.rows[0].user_id;

    if (full_name || phone || avatar_url) {
      const fields = [];
      const vals = [];
      if (full_name) { vals.push(full_name); fields.push(`full_name = $${vals.length}`); }
      if (phone) { vals.push(phone); fields.push(`phone = $${vals.length}`); }
      if (avatar_url) { vals.push(avatar_url); fields.push(`avatar_url = $${vals.length}`); }
      vals.push(userId);
      await client.query(`UPDATE public.users SET ${fields.join(', ')} WHERE id = $${vals.length}`, vals);
    }

    const tFields = [];
    const tVals = [];
    const tMap = { subject: subject_specialization, qualification, joining_date, salary, is_active };
    for (const [k, v] of Object.entries(tMap)) {
      if (v !== undefined) { tVals.push(v); tFields.push(`${k} = $${tVals.length}`); }
    }
    if (tFields.length) {
      tVals.push(id);
      await client.query(`UPDATE public.teachers SET ${tFields.join(', ')} WHERE id = $${tVals.length}`, tVals);
    }

    await client.query('COMMIT');
    return getTeacher(id);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function deleteTeacher(id) {
  const { rows } = await db.query(
    'UPDATE public.teachers SET is_active = FALSE WHERE id = $1 RETURNING id',
    [id]
  );
  if (!rows[0]) throw new AppError('Teacher not found', 404);
  return { message: 'Teacher deactivated' };
}

async function getTeacherClasses(teacherId) {
  const { rows } = await db.query(
    `SELECT c.id, c.name, c.grade, c.section, c.academic_year, c.is_active,
            ta.assigned_at,
            COUNT(ce.id) FILTER (WHERE ce.is_active = true) AS student_count
     FROM public.teacher_assignments ta
     JOIN public.classes c ON c.id = ta.class_id
     LEFT JOIN public.class_enrollments ce ON ce.class_id = c.id
     WHERE ta.teacher_id = $1
     GROUP BY c.id, c.name, c.grade, c.section, c.academic_year, c.is_active, ta.assigned_at
     ORDER BY ta.assigned_at DESC`,
    [teacherId]
  );
  return rows;
}

module.exports = { listTeachers, getTeacher, createTeacher, updateTeacher, deleteTeacher, getTeacherClasses };
