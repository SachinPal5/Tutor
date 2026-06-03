const Joi = require('joi');

const createLectureSchema = Joi.object({
  title: Joi.string().min(2).max(200).trim().required(),
  description: Joi.string().max(1000).allow(null, '').optional(),
  course_id: Joi.string().uuid().required(),
  order_index: Joi.number().integer().min(1).required(),
  duration_minutes: Joi.number().integer().min(1).allow(null).optional(),
  is_free_preview: Joi.boolean().default(false),
});

const updateLectureSchema = createLectureSchema.fork(
  ['title', 'course_id', 'order_index'],
  (field) => field.optional()
);

module.exports = { createLectureSchema, updateLectureSchema };
