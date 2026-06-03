const Joi = require('joi');

const createTeacherSchema = Joi.object({
  full_name: Joi.string().min(2).max(100).trim().required(),
  email: Joi.string().email().required(),
  phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).required(),
  subject_specialization: Joi.string().max(200).allow(null, '').optional(),
  qualification: Joi.string().max(200).allow(null, '').optional(),
  joining_date: Joi.date().optional(),
  salary: Joi.number().min(0).allow(null).optional(),
});

const updateTeacherSchema = Joi.object({
  full_name: Joi.string().min(2).max(100).trim().optional(),
  phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).optional(),
  avatar_url: Joi.string().uri().allow(null, '').optional(),
  subject_specialization: Joi.string().max(200).allow(null, '').optional(),
  qualification: Joi.string().max(200).allow(null, '').optional(),
  joining_date: Joi.date().optional(),
  salary: Joi.number().min(0).allow(null).optional(),
  is_active: Joi.boolean().optional(),
});

module.exports = { createTeacherSchema, updateTeacherSchema };
