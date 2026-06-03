const Joi = require('joi');

const createClassSchema = Joi.object({
  name: Joi.string().min(2).max(100).trim().required(),
  grade: Joi.string().max(20).allow(null, '').optional(),
  section: Joi.string().max(20).allow(null, '').optional(),
  academic_year: Joi.string().pattern(/^\d{4}-\d{4}$/).allow(null, '').optional(),
  description: Joi.string().max(500).allow(null, '').optional(),
  max_students: Joi.number().integer().min(1).max(500).allow(null).optional(),
  medium: Joi.string().valid('English', 'Hindi', 'Gujarati', 'Other').allow(null, '').optional(),
});

const updateClassSchema = createClassSchema.fork(
  ['name'],
  (field) => field.optional()
).concat(Joi.object({ is_active: Joi.boolean().optional() }));

module.exports = { createClassSchema, updateClassSchema };
