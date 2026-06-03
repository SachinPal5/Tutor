const Joi = require('joi');

const createStudentSchema = Joi.object({
  full_name: Joi.string().min(2).max(100).trim().required(),
  email: Joi.string().email().required(),
  phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).required().messages({
    'string.pattern.base': 'phone must be a valid phone number (10-15 digits)',
  }),
  date_of_birth: Joi.string().isoDate().allow(null, '').optional(),
  parent_name: Joi.string().max(100).allow(null, '').optional(),
  parent_phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).allow(null, '').optional(),
  address: Joi.string().max(500).allow(null, '').optional(),
  school_name: Joi.string().max(200).allow(null, '').optional(),
  board: Joi.string().valid('CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER').allow(null).optional(),
  medium: Joi.string().max(50).allow(null, '').optional(),
  class_id: Joi.string().uuid().optional(),
});

const updateStudentSchema = createStudentSchema.fork(
  ['full_name', 'phone'],
  (field) => field.optional()
).fork(['email'], (field) => field.forbidden());

module.exports = { createStudentSchema, updateStudentSchema };
