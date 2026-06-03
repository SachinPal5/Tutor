const Joi = require('joi');

const createMaterialSchema = Joi.object({
  title: Joi.string().min(2).max(200).trim().required(),
  description: Joi.string().max(1000).allow(null, '').optional(),
  class_id: Joi.string().uuid().required(),
  is_free: Joi.boolean().default(true),
});

const updateMaterialSchema = createMaterialSchema.fork(
  ['title', 'class_id'],
  (field) => field.optional()
);

module.exports = { createMaterialSchema, updateMaterialSchema };
