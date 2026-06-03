const Joi = require('joi');

const createChapterSchema = Joi.object({
  subject_id:  Joi.string().uuid().required(),
  name:        Joi.string().min(2).max(150).required(),
  description: Joi.string().max(500).optional().allow('', null),
  order_index: Joi.number().integer().min(0).default(0),
});

const updateChapterSchema = Joi.object({
  name:        Joi.string().min(2).max(150),
  description: Joi.string().max(500).allow('', null),
  order_index: Joi.number().integer().min(0),
}).min(1);

module.exports = { createChapterSchema, updateChapterSchema };
