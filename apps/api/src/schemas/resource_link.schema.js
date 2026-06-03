const Joi = require('joi');

const createResourceLinkSchema = Joi.object({
  class_id:    Joi.string().uuid().optional().allow(null),
  subject_id:  Joi.string().uuid().optional().allow(null),
  chapter_id:  Joi.string().uuid().optional().allow(null),
  title:       Joi.string().min(2).max(200).required(),
  url:         Joi.string().uri().required(),
  platform:    Joi.string().valid('youtube', 'instagram', 'telegram', 'whatsapp', 'other').required(),
  description: Joi.string().max(500).optional().allow('', null),
  is_free:     Joi.boolean().default(true),
  order_index: Joi.number().integer().min(0).default(0),
}).or('class_id', 'subject_id', 'chapter_id');

const updateResourceLinkSchema = Joi.object({
  title:       Joi.string().min(2).max(200),
  url:         Joi.string().uri(),
  platform:    Joi.string().valid('youtube', 'instagram', 'telegram', 'whatsapp', 'other'),
  description: Joi.string().max(500).allow('', null),
  is_free:     Joi.boolean(),
  order_index: Joi.number().integer().min(0),
}).min(1);

module.exports = { createResourceLinkSchema, updateResourceLinkSchema };
