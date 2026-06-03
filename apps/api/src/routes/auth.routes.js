const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const Joi = require('joi');

const router = Router();

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const registerSchema = Joi.object({
  full_name: Joi.string().min(2).max(100).trim().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  phone: Joi.string().trim().pattern(/^\+?[0-9]{10,15}$/).optional().allow(''),
  date_of_birth: Joi.date().optional(),
  parent_name: Joi.string().max(100).trim().optional().allow(''),
  parent_phone: Joi.string().trim().pattern(/^\+?[0-9]{10,15}$/).optional().allow(''),
  address: Joi.string().max(500).trim().optional().allow(''),
  school_name: Joi.string().max(200).trim().optional().allow(''),
  board: Joi.string().valid('CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER').optional().allow(''),
  medium: Joi.string().max(50).trim().optional().allow(''),
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().min(6).required(),
  newPassword: Joi.string().min(8).required(),
});

router.post('/login', validate(loginSchema), authController.login);
router.post('/register', validate(registerSchema), authController.register);
router.get('/me', requireAuth, authController.getProfile);
router.patch('/me/password', requireAuth, validate(changePasswordSchema), authController.changePassword);

module.exports = router;
