const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function login({ email, password }) {
  const { rows } = await db.query(
    'SELECT id, full_name, email, password_hash, role, is_active FROM public.users WHERE email = $1',
    [email]
  );
  const user = rows[0];

  if (!user) throw new AppError('Invalid email or password', 401);
  if (!user.is_active) throw new AppError('Account has been deactivated', 403);

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw new AppError('Invalid email or password', 401);

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  return {
    token,
    user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role },
  };
}

async function getProfile(userId) {
  const { rows } = await db.query(
    'SELECT id, full_name, email, phone, role, avatar_url, is_active, created_at FROM public.users WHERE id = $1',
    [userId]
  );
  if (!rows[0]) throw new AppError('User not found', 404);
  return rows[0];
}

async function register(data) {
  const studentsService = require('./students.service');
  const student = await studentsService.createStudent(data);
  const token = jwt.sign(
    { userId: student.user_id, role: 'student' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  return {
    token,
    user: { id: student.user_id, full_name: student.full_name, email: student.email, role: 'student' },
  };
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const { rows } = await db.query(
    'SELECT password_hash FROM public.users WHERE id = $1',
    [userId]
  );
  if (!rows[0]) throw new AppError('User not found', 404);

  const valid = await bcrypt.compare(currentPassword, rows[0].password_hash);
  if (!valid) throw new AppError('Current password is incorrect', 400);

  const hash = await bcrypt.hash(newPassword, 12);
  await db.query('UPDATE public.users SET password_hash = $1 WHERE id = $2', [hash, userId]);

  return { message: 'Password changed successfully' };
}

module.exports = { login, getProfile, register, changePassword };
