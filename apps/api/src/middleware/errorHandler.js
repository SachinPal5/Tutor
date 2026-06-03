const logger = require('../lib/logger');

class AppError extends Error {
  constructor(message, statusCode = 500, code = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

function errorHandler(err, req, res, next) {
  logger.error({
    message: err.message,
    statusCode: err.statusCode || 500,
    stack: err.stack,
    path: req.originalUrl,
    method: req.method,
    userId: req.user?.id || 'unauthenticated',
  });

  if (err.code === '23505') {
    return res.status(409).json({ error: 'A record with this information already exists' });
  }

  if (err.code === '23503') {
    return res.status(400).json({ error: 'Referenced record does not exist' });
  }

  if (err.message?.includes('CORS')) {
    return res.status(403).json({ error: err.message });
  }

  if (err.isOperational) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.code && { code: err.code }),
    });
  }

  if (process.env.NODE_ENV === 'production') {
    return res.status(500).json({ error: 'An unexpected error occurred. Please try again.' });
  }

  res.status(500).json({ error: err.message, stack: err.stack });
}

module.exports = { AppError, errorHandler };
