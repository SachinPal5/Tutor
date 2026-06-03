const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');
const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function listStudents({ page = 0, limit = 20, search = '', isActive } = {}) {
  const offset = page * limit;
  const conditions = ['1=1'];
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(u.full_name ILIKE $${params.length} OR u.email ILIKE $${params.length} OR s.roll_number ILIKE $${params.length})`);
  }
  if (isActive !== undefined) {
    params.push(isActive);
    conditions.push(`s.is_active = $${params.length}`);
  }

  const where = conditions.join(' AND ');
  params.push(limit, offset);

  const { rows } = await db.query(
    `SELECT s.id, s.roll_number, s.date_of_birth, s.parent_name, s.parent_phone,
            s.address, s.school_name, s.board, s.medium, s.admission_date, s.is_active,
            s.created_at, u.id AS user_id, u.full_name, u.email, u.phone, u.avatar_url
     FROM public.students s
     JOIN public.users u ON u.id = s.user_id
     WHERE ${where}
     ORDER BY s.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const countParams = params.slice(0, params.length - 2);
  const { rows: countRows } = await db.query(
    `SELECT COUNT(*) FROM public.students s JOIN public.users u ON u.id = s.user_id WHERE ${where}`,
    countParams
  );

  return { data: rows, total: parseInt(countRows[0].count), page, limit };
}

async function getStudent(id) {
  const { rows } = await db.query(
    `SELECT s.*, u.full_name, u.email, u.phone, u.avatar_url, u.role
     FROM public.students s
     JOIN public.users u ON u.id = s.user_id
     WHERE s.id = $1`,
    [id]
  );
  if (!rows[0]) throw new AppError('Student not found', 404);
  return rows[0];
}

async function createStudent({ full_name, email, password, phone, roll_number, date_of_birth,
  parent_name, parent_phone, address, school_name, board, medium, admission_date }) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const existing = await client.query('SELECT id FROM public.users WHERE email = $1', [email]);
    if (existing.rows[0]) throw new AppError('Email already in use', 409);

    const sanitizedPhone = phone || null;
    const sanitizedParentPhone = parent_phone || null;
    const sanitizedAddress = address || null;
    const sanitizedSchool = school_name || null;
    const sanitizedBoard = board || null;
    const sanitizedMedium = medium || null;

    const hash = await bcrypt.hash(password || 'ChangeMe@123', 12);
    const { rows: userRows } = await client.query(
      `INSERT INTO public.users (full_name, email, password_hash, phone, role)
       VALUES ($1, $2, $3, $4, 'student') RETURNING id`,
      [full_name, email, hash, sanitizedPhone]
    );
    const userId = userRows[0].id;

    const finalRollNumber = roll_number || ('S-' + randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase());
    const { rows: studentRows } = await client.query(
      `INSERT INTO public.students (user_id, roll_number, date_of_birth, parent_name, parent_phone,
         address, school_name, board, medium, admission_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [userId, finalRollNumber, date_of_birth, parent_name, sanitizedParentPhone,
        sanitizedAddress, sanitizedSchool, sanitizedBoard, sanitizedMedium, admission_date || new Date()]
    );

    await client.query('COMMIT');
    return { ...studentRows[0], full_name, email, phone };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function updateStudent(id, updates) {
  const { full_name, phone, avatar_url, roll_number, date_of_birth,
    parent_name, parent_phone, address, school_name, board, medium, is_active } = updates;

  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const studentResult = await client.query('SELECT user_id FROM public.students WHERE id = $1', [id]);
    if (!studentResult.rows[0]) throw new AppError('Student not found', 404);
    const userId = studentResult.rows[0].user_id;

    if (full_name || phone || avatar_url) {
      const fields = [];
      const vals = [];
      if (full_name) { vals.push(full_name); fields.push(`full_name = $${vals.length}`); }
      if (phone) { vals.push(phone); fields.push(`phone = $${vals.length}`); }
      if (avatar_url) { vals.push(avatar_url); fields.push(`avatar_url = $${vals.length}`); }
      vals.push(userId);
      await client.query(`UPDATE public.users SET ${fields.join(', ')} WHERE id = $${vals.length}`, vals);
    }

    const sFields = [];
    const sVals = [];
    const sMap = { roll_number, date_of_birth, parent_name, parent_phone, address, school_name, board, medium, is_active };
    for (const [k, v] of Object.entries(sMap)) {
      if (v !== undefined) { sVals.push(v); sFields.push(`${k} = $${sVals.length}`); }
    }
    if (sFields.length) {
      sVals.push(id);
      await client.query(`UPDATE public.students SET ${sFields.join(', ')} WHERE id = $${sVals.length}`, sVals);
    }

    await client.query('COMMIT');
    return getStudent(id);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function deleteStudent(id) {
  const { rows } = await db.query(
    'UPDATE public.students SET is_active = FALSE WHERE id = $1 RETURNING id',
    [id]
  );
  if (!rows[0]) throw new AppError('Student not found', 404);
  return { message: 'Student deactivated' };
}

async function getStudentByUserId(userId) {
  const { rows } = await db.query(
    `SELECT s.*, u.full_name, u.email, u.phone, u.avatar_url, u.role
     FROM public.students s
     JOIN public.users u ON u.id = s.user_id
     WHERE s.user_id = $1`,
    [userId]
  );
  if (!rows[0]) throw new AppError('Student profile not found', 404);
  return rows[0];
}

async function updateStudentByUserId(userId, updates) {
  const { phone, parent_name, parent_phone, address } = updates;
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const studentResult = await client.query('SELECT id FROM public.students WHERE user_id = $1', [userId]);
    if (!studentResult.rows[0]) throw new AppError('Student not found', 404);
    const studentId = studentResult.rows[0].id;

    if (phone) {
      await client.query('UPDATE public.users SET phone = $1 WHERE id = $2', [phone, userId]);
    }
    const sFields = [];
    const sVals = [];
    const sMap = { parent_name, parent_phone, address };
    for (const [k, v] of Object.entries(sMap)) {
      if (v !== undefined) { sVals.push(v); sFields.push(`${k} = $${sVals.length}`); }
    }
    if (sFields.length) {
      sVals.push(studentId);
      await client.query(`UPDATE public.students SET ${sFields.join(', ')} WHERE id = $${sVals.length}`, sVals);
    }
    await client.query('COMMIT');
    return getStudentByUserId(userId);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { listStudents, getStudent, getStudentByUserId, updateStudentByUserId, createStudent, updateStudent, deleteStudent };
