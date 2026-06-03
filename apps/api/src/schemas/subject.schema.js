const Joi = require('joi');

const createSubjectSchema = Joi.object({
  class_id:     Joi.string().uuid().required(),
  name:         Joi.string().min(2).max(100).required(),
  subject_code: Joi.string().max(20).optional().allow('', null),
  order_index:  Joi.number().integer().min(0).default(0),
});

const updateSubjectSchema = Joi.object({
  name:         Joi.string().min(2).max(100),
  subject_code: Joi.string().max(20).allow('', null),
  order_index:  Joi.number().integer().min(0),
  is_active:    Joi.boolean(),
}).min(1);

module.exports = { createSubjectSchema, updateSubjectSchema };
