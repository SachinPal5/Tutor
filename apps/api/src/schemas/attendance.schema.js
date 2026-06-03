const Joi = require('joi');

const markAttendanceSchema = Joi.object({
  class_id: Joi.string().uuid().required(),
  date: Joi.string().isoDate().required(),
  records: Joi.array().items(
    Joi.object({
      student_id: Joi.string().uuid().required(),
      status: Joi.string().valid('present', 'absent', 'late', 'excused').required(),
      notes: Joi.string().max(500).allow(null, '').optional(),
    })
  ).min(1).required(),
});

module.exports = { markAttendanceSchema };
