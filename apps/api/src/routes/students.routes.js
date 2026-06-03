const { Router } = require('express');
const studentsController = require('../controllers/students.controller');
const { requireRole } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const Joi = require('joi');

const router = Router();

const createSchema = Joi.object({
  full_name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).optional(),
  phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).optional(),
  roll_number: Joi.string().optional(),
  date_of_birth: Joi.date().optional(),
  parent_name: Joi.string().max(100).optional(),
  parent_phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).optional(),
  address: Joi.string().max(500).optional(),
  school_name: Joi.string().max(200).optional(),
  board: Joi.string().valid('CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER').optional(),
  medium: Joi.string().max(50).optional(),
  admission_date: Joi.date().optional(),
});

const updateSchema = Joi.object({
  full_name: Joi.string().min(2).max(100).optional(),
  phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).optional(),
  avatar_url: Joi.string().uri().optional(),
  roll_number: Joi.string().optional(),
  date_of_birth: Joi.date().optional(),
  parent_name: Joi.string().max(100).optional(),
  parent_phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).optional(),
  address: Joi.string().max(500).optional(),
  school_name: Joi.string().max(200).optional(),
  board: Joi.string().valid('CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER').optional(),
  medium: Joi.string().max(50).optional(),
  is_active: Joi.boolean().optional(),
});

const selfUpdateSchema = Joi.object({
  phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).optional(),
  parent_name: Joi.string().max(100).optional(),
  parent_phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).optional(),
  address: Joi.string().max(500).optional(),
});

router.get('/me', requireRole('student'), studentsController.getMe);
router.patch('/me', requireRole('student'), validate(selfUpdateSchema), studentsController.updateMe);
router.get('/', requireRole('admin', 'teacher'), studentsController.list);
router.get('/:id', requireRole('admin', 'teacher'), studentsController.getOne);
router.post('/', requireRole('admin'), validate(createSchema), studentsController.create);
router.patch('/:id', requireRole('admin'), validate(updateSchema), studentsController.update);
router.delete('/:id', requireRole('admin'), studentsController.remove);

module.exports = router;
