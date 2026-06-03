const Joi = require('joi');

const createPaymentSchema = Joi.object({
  student_id: Joi.string().uuid().required(),
  amount: Joi.number().positive().required(),
  payment_method: Joi.string().valid('cash', 'upi', 'bank_transfer', 'cheque', 'online').required(),
  payment_date: Joi.string().isoDate().required(),
  fee_ids: Joi.array().items(Joi.string().uuid()).min(1).required(),
  notes: Joi.string().max(500).allow(null, '').optional(),
  transaction_ref: Joi.string().max(200).allow(null, '').optional(),
});

module.exports = { createPaymentSchema };
