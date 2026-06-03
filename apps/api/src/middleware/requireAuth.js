const jwt = require('jsonwebtoken');
const db = require('../lib/db');
const { AppError } = require('./errorHandler');

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('No authentication token provided', 401);
    }

    const token = authHeader.split('Bearer ')[1];

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      throw new AppError('Invalid or expired token', 401);
    }

    const { rows } = await db.query(
      'SELECT id, full_name, email, role, is_active FROM public.users WHERE id = $1',
      [payload.userId]
    );
    const profile = rows[0];

    if (!profile) throw new AppError('User not found', 401);
    if (!profile.is_active) throw new AppError('Account has been deactivated', 403);

    req.user = profile;
    next();
  } catch (err) {
    next(err);
  }
}

function requireRole(...roles) {
  return [
    requireAuth,
    (req, res, next) => {
      if (!roles.includes(req.user.role)) {
        return next(new AppError(`Access denied. Required role: ${roles.join(' or ')}`, 403));
      }
      next();
    },
  ];
}

module.exports = { requireAuth, requireRole };
