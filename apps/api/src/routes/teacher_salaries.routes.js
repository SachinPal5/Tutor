const { Router } = require('express');
const { requireRole } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const Joi = require('joi');
const ctrl = require('../controllers/teacher_salaries.controller');

const router = Router();

const createSchema = Joi.object({
  teacher_id: Joi.string().uuid().required(),
  month: Joi.number().integer().min(1).max(12).required(),
  year: Joi.number().integer().min(2020).required(),
  base_salary: Joi.number().min(0).required(),
  bonus: Joi.number().min(0).default(0),
  deductions: Joi.number().min(0).default(0),
  notes: Joi.string().allow('', null).optional(),
});

router.get('/', requireRole('admin'), ctrl.list);
router.post('/', requireRole('admin'), validate(createSchema), ctrl.create);
router.patch('/:id/mark-paid', requireRole('admin'), ctrl.markPaid);
router.delete('/:id', requireRole('admin'), ctrl.remove);

module.exports = router;
