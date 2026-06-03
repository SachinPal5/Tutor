const { Router } = require('express');
const feesController = require('../controllers/fees.controller');
const { requireRole } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const { createFeeSchema, createBulkFeeSchema } = require('../schemas/fee.schema');
const Joi = require('joi');

const router = Router();

const updateFeeSchema = Joi.object({
  status: Joi.string().valid('pending', 'paid', 'overdue', 'partial', 'waived').optional(),
  amount: Joi.number().positive().optional(),
  due_date: Joi.string().isoDate().optional(),
  description: Joi.string().min(3).max(200).optional(),
});

router.get('/my', requireRole('student'), feesController.getMyFees);
router.get('/teacher', requireRole('teacher'), feesController.getTeacherFees);
router.get('/', requireRole('admin'), feesController.list);
router.get('/pending', requireRole('admin'), feesController.getPending);
router.get('/student/:studentId', requireRole('admin'), feesController.getForStudent);
router.post('/', requireRole('admin'), validate(createFeeSchema), feesController.create);
router.post('/bulk-create', requireRole('admin'), validate(createBulkFeeSchema), feesController.bulkCreate);
router.patch('/:id', requireRole('admin'), validate(updateFeeSchema), feesController.update);

module.exports = router;
