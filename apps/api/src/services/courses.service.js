const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function listCourses({ page = 0, limit = 20, search = '', isPublished } = {}) {
  const offset = page * limit;
  const conditions = ['1=1'];
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(c.title ILIKE $${params.length} OR c.description ILIKE $${params.length})`);
  }
  if (isPublished !== undefined) {
    params.push(isPublished);
    conditions.push(`c.is_published = $${params.length}`);
  }

  const where = conditions.join(' AND ');
  params.push(limit, offset);

  const { rows } = await db.query(
    `SELECT c.*, u.full_name AS created_by_name,
            COUNT(DISTINCT l.id) AS lecture_count,
            COUNT(DISTINCT ce.id) AS enrollment_count
     FROM public.courses c
     JOIN public.users u ON u.id = c.created_by
     LEFT JOIN public.lectures l ON l.course_id = c.id
     LEFT JOIN public.course_enrollments ce ON ce.course_id = c.id
     WHERE ${where}
     GROUP BY c.id, u.full_name
     ORDER BY c.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const countParams = params.slice(0, params.length - 2);
  const { rows: countRows } = await db.query(
    `SELECT COUNT(*) FROM public.courses c WHERE ${where}`,
    countParams
  );

  return { data: rows, total: parseInt(countRows[0].count), page, limit };
}

async function getCourse(id) {
  const { rows } = await db.query(
    `SELECT c.*, u.full_name AS created_by_name,
            COUNT(DISTINCT l.id) AS lecture_count,
            COUNT(DISTINCT ce.id) AS enrollment_count
     FROM public.courses c
     JOIN public.users u ON u.id = c.created_by
     LEFT JOIN public.lectures l ON l.course_id = c.id
     LEFT JOIN public.course_enrollments ce ON ce.course_id = c.id
     WHERE c.id = $1
     GROUP BY c.id, u.full_name`,
    [id]
  );
  if (!rows[0]) throw new AppError('Course not found', 404);
  return rows[0];
}

async function getPublicCourse(id) {
  const { rows } = await db.query(
    `SELECT c.*, u.full_name AS created_by_name,
            COUNT(DISTINCT l.id) AS lecture_count,
            COUNT(DISTINCT ce.id) AS enrollment_count
     FROM public.courses c
     JOIN public.users u ON u.id = c.created_by
     LEFT JOIN public.lectures l ON l.course_id = c.id
     LEFT JOIN public.course_enrollments ce ON ce.course_id = c.id
     WHERE c.id = $1 AND c.is_published = TRUE
     GROUP BY c.id, u.full_name`,
    [id]
  );
  if (!rows[0]) throw new AppError('Course not found', 404);
  return rows[0];
}

async function createCourse(data, createdBy) {
  const { title, description, thumbnail_url, is_free, price } = data;
  const { rows } = await db.query(
    `INSERT INTO public.courses (title, description, thumbnail_url, is_free, price, created_by)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [title, description || null, thumbnail_url || null, is_free || false, price || 0, createdBy]
  );
  return rows[0];
}

async function updateCourse(id, updates) {
  const { title, description, thumbnail_url, is_free, price, is_published } = updates;
  const fields = [];
  const vals = [];
  const map = { title, description, thumbnail_url, is_free, price, is_published };
  for (const [k, v] of Object.entries(map)) {
    if (v !== undefined) { vals.push(v); fields.push(`${k} = $${vals.length}`); }
  }
  if (!fields.length) throw new AppError('Nothing to update', 400);
  vals.push(id);
  const { rows } = await db.query(
    `UPDATE public.courses SET ${fields.join(', ')} WHERE id = $${vals.length} RETURNING *`,
    vals
  );
  if (!rows[0]) throw new AppError('Course not found', 404);
  return rows[0];
}

async function publishCourse(id) {
  const { rows } = await db.query(
    'UPDATE public.courses SET is_published = true WHERE id = $1 RETURNING *',
    [id]
  );
  if (!rows[0]) throw new AppError('Course not found', 404);
  return rows[0];
}

async function deleteCourse(id) {
  const { rows } = await db.query(
    'DELETE FROM public.courses WHERE id = $1 RETURNING id',
    [id]
  );
  if (!rows[0]) throw new AppError('Course not found', 404);
  return { message: 'Course deleted' };
}

async function enrollStudent(courseId, studentId, paymentId) {
  const { rows } = await db.query(
    `INSERT INTO public.course_enrollments (student_id, course_id, payment_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (student_id, course_id) DO NOTHING
     RETURNING *`,
    [studentId, courseId, paymentId || null]
  );
  return rows[0] || { message: 'Student already enrolled' };
}

module.exports = { listCourses, getCourse, createCourse, updateCourse, publishCourse, deleteCourse, enrollStudent };
