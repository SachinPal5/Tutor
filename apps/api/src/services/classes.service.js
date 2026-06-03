const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function listClasses({ page = 0, limit = 20, search = '', isActive, teacherId } = {}) {
  const offset = page * limit;
  const conditions = ['1=1'];
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(c.name ILIKE $${params.length} OR c.grade ILIKE $${params.length} OR c.section ILIKE $${params.length})`);
  }
  if (isActive !== undefined) {
    params.push(isActive);
    conditions.push(`c.is_active = $${params.length}`);
  }
  if (teacherId) {
    params.push(teacherId);
    conditions.push(`EXISTS (SELECT 1 FROM public.teacher_assignments ta WHERE ta.class_id = c.id AND ta.teacher_id = $${params.length})`);
  }

  const where = conditions.join(' AND ');
  params.push(limit, offset);

  const { rows } = await db.query(
    `SELECT c.*,
            COUNT(DISTINCT ce.id) FILTER (WHERE ce.is_active = true) AS student_count,
            COUNT(DISTINCT ta.id) AS teacher_count
     FROM public.classes c
     LEFT JOIN public.class_enrollments ce ON ce.class_id = c.id
     LEFT JOIN public.teacher_assignments ta ON ta.class_id = c.id
     WHERE ${where}
     GROUP BY c.id
     ORDER BY c.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const countParams = params.slice(0, params.length - 2);
  const { rows: countRows } = await db.query(
    `SELECT COUNT(*) FROM public.classes c WHERE ${where}`,
    countParams
  );

  return { data: rows, total: parseInt(countRows[0].count), page, limit };
}

async function getClass(id) {
  const { rows } = await db.query(
    `SELECT c.*,
            COUNT(DISTINCT ce.id) FILTER (WHERE ce.is_active = true) AS student_count
     FROM public.classes c
     LEFT JOIN public.class_enrollments ce ON ce.class_id = c.id
     WHERE c.id = $1
     GROUP BY c.id`,
    [id]
  );
  if (!rows[0]) throw new AppError('Class not found', 404);
  return rows[0];
}

async function createClass(data, createdBy) {
  const { name, grade, section, academic_year, description, max_students, medium } = data;
  const { rows } = await db.query(
    `INSERT INTO public.classes (name, grade, section, academic_year, description, max_students, medium, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [name, grade || null, section || null, academic_year || null, description || null, max_students || null, medium || null, createdBy]
  );
  return rows[0];
}

async function updateClass(id, updates) {
  const { name, grade, section, academic_year, description, max_students, is_active, medium } = updates;
  const fields = [];
  const vals = [];
  const map = { name, grade, section, academic_year, description, max_students, is_active, medium };
  for (const [k, v] of Object.entries(map)) {
    if (v !== undefined) { vals.push(v); fields.push(`${k} = $${vals.length}`); }
  }
  if (!fields.length) throw new AppError('Nothing to update', 400);
  vals.push(id);
  const { rows } = await db.query(
    `UPDATE public.classes SET ${fields.join(', ')} WHERE id = $${vals.length} RETURNING *`,
    vals
  );
  if (!rows[0]) throw new AppError('Class not found', 404);
  return rows[0];
}

async function deleteClass(id) {
  const { rows } = await db.query(
    'UPDATE public.classes SET is_active = FALSE WHERE id = $1 RETURNING id',
    [id]
  );
  if (!rows[0]) throw new AppError('Class not found', 404);
  return { message: 'Class deactivated' };
}

async function getClassStudents(classId, { page = 0, limit = 20, search = '' } = {}) {
  const offset = page * limit;
  const params = [classId];
  let searchClause = '';
  if (search) {
    params.push(`%${search}%`);
    searchClause = `AND (u.full_name ILIKE $${params.length} OR u.email ILIKE $${params.length})`;
  }
  params.push(limit, offset);

  const { rows } = await db.query(
    `SELECT s.id, s.roll_number, ce.is_active AS enrollment_active, ce.enrolled_at,
            u.full_name, u.email, u.phone, u.avatar_url
     FROM public.class_enrollments ce
     JOIN public.students s ON s.id = ce.student_id
     JOIN public.users u ON u.id = s.user_id
     WHERE ce.class_id = $1 AND ce.is_active = true ${searchClause}
     ORDER BY u.full_name
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const countParams = [classId];
  if (search) countParams.push(`%${search}%`);
  const { rows: countRows } = await db.query(
    `SELECT COUNT(*) FROM public.class_enrollments ce
     JOIN public.students s ON s.id = ce.student_id
     JOIN public.users u ON u.id = s.user_id
     WHERE ce.class_id = $1 AND ce.is_active = true ${search ? `AND (u.full_name ILIKE $2 OR u.email ILIKE $2)` : ''}`,
    countParams
  );
  return { data: rows, total: parseInt(countRows[0].count), page, limit };
}

async function getClassTeachers(classId) {
  const { rows } = await db.query(
    `SELECT t.id, t.subject, t.qualification, ta.assigned_at,
            u.full_name, u.email, u.phone, u.avatar_url
     FROM public.teacher_assignments ta
     JOIN public.teachers t ON t.id = ta.teacher_id
     JOIN public.users u ON u.id = t.user_id
     WHERE ta.class_id = $1
     ORDER BY ta.assigned_at`,
    [classId]
  );
  return rows;
}

async function enrollStudent(classId, studentId, enrolledBy) {
  const classRow = await db.query('SELECT id FROM public.classes WHERE id = $1', [classId]);
  if (!classRow.rows[0]) throw new AppError('Class not found', 404);

  const studentRow = await db.query('SELECT id FROM public.students WHERE id = $1', [studentId]);
  if (!studentRow.rows[0]) throw new AppError('Student not found', 404);

  const { rows } = await db.query(
    `INSERT INTO public.class_enrollments (student_id, class_id, enrolled_by)
     VALUES ($1, $2, $3)
     ON CONFLICT (student_id, class_id) DO UPDATE SET is_active = true
     RETURNING *`,
    [studentId, classId, enrolledBy]
  );
  return rows[0];
}

async function unenrollStudent(classId, studentId) {
  const { rows } = await db.query(
    `UPDATE public.class_enrollments SET is_active = false
     WHERE class_id = $1 AND student_id = $2 RETURNING id`,
    [classId, studentId]
  );
  if (!rows[0]) throw new AppError('Enrollment not found', 404);
  return { message: 'Student removed from class' };
}

async function assignTeacher(classId, teacherId, assignedBy) {
  const classRow = await db.query('SELECT id FROM public.classes WHERE id = $1', [classId]);
  if (!classRow.rows[0]) throw new AppError('Class not found', 404);

  const teacherRow = await db.query('SELECT id FROM public.teachers WHERE id = $1', [teacherId]);
  if (!teacherRow.rows[0]) throw new AppError('Teacher not found', 404);

  const { rows } = await db.query(
    `INSERT INTO public.teacher_assignments (teacher_id, class_id, assigned_by)
     VALUES ($1, $2, $3)
     ON CONFLICT (teacher_id, class_id) DO NOTHING
     RETURNING *`,
    [teacherId, classId, assignedBy]
  );
  return rows[0] || { message: 'Teacher already assigned' };
}

async function unassignTeacher(classId, teacherId) {
  const { rows } = await db.query(
    'DELETE FROM public.teacher_assignments WHERE class_id = $1 AND teacher_id = $2 RETURNING id',
    [classId, teacherId]
  );
  if (!rows[0]) throw new AppError('Assignment not found', 404);
  return { message: 'Teacher unassigned from class' };
}

async function getMyClasses(userId) {
  const { rows } = await db.query(
    `SELECT c.*
     FROM public.classes c
     JOIN public.class_enrollments ce ON ce.class_id = c.id
     JOIN public.students s ON s.id = ce.student_id
     WHERE s.user_id = $1 AND ce.is_active = true AND c.is_active = true
     ORDER BY c.name`,
    [userId]
  );
  return rows;
}

module.exports = {
  listClasses, getClass, getMyClasses, createClass, updateClass, deleteClass,
  getClassStudents, getClassTeachers,
  enrollStudent, unenrollStudent,
  assignTeacher, unassignTeacher,
};
