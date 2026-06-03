const Joi = require('joi');

const createCourseSchema = Joi.object({
  title: Joi.string().min(2).max(200).trim().required(),
  description: Joi.string().max(2000).allow(null, '').optional(),
  thumbnail_url: Joi.string().uri().allow(null, '').optional(),
  is_free: Joi.boolean().default(false),
  price: Joi.number().min(0).allow(null).optional(),
  class_id: Joi.string().uuid().allow(null).optional(),
});

const updateCourseSchema = createCourseSchema.fork(
  ['title'],
  (field) => field.optional()
);

module.exports = { createCourseSchema, updateCourseSchema };
