const { AppError } = require('./errorHandler');

function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,   // collect all errors, not just the first
      stripUnknown: true,  // remove fields not in schema
    });

    if (error) {
      const messages = error.details.map(d => d.message).join(', ');
      return next(new AppError(`Validation failed: ${messages}`, 400));
    }

    req.body = value;
    next();
  };
}

module.exports = { validate };
