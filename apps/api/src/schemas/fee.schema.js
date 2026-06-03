const Joi = require('joi');

const createFeeSchema = Joi.object({
  student_id: Joi.string().uuid().required(),
  class_id: Joi.string().uuid().allow(null).optional(),
  fee_type: Joi.string().valid('tuition', 'admission', 'exam', 'material', 'other').required(),
  amount: Joi.number().positive().required(),
  due_date: Joi.string().isoDate().required(),
  notes: Joi.string().max(500).allow(null, '').optional(),
});

const createBulkFeeSchema = Joi.object({
  class_id: Joi.string().uuid().required(),
  fee_type: Joi.string().valid('tuition', 'admission', 'exam', 'material', 'other').required(),
  amount: Joi.number().positive().required(),
  due_date: Joi.string().isoDate().required(),
  notes: Joi.string().max(500).allow(null, '').optional(),
});

module.exports = { createFeeSchema, createBulkFeeSchema };
