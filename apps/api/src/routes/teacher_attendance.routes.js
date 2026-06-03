const { Router } = require('express');
const { requireRole } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const Joi = require('joi');
const ctrl = require('../controllers/teacher_attendance.controller');

const router = Router();

const upsertSchema = Joi.object({
  teacher_id: Joi.string().uuid().required(),
  date: Joi.string().isoDate().required(),
  status: Joi.string().valid('present', 'absent', 'late', 'half_day').required(),
  notes: Joi.string().allow('', null).optional(),
});

const bulkSchema = Joi.object({
  records: Joi.array().items(upsertSchema).min(1).required(),
});

router.get('/', requireRole('admin'), ctrl.list);
router.post('/', requireRole('admin'), validate(upsertSchema), ctrl.upsert);
router.post('/bulk', requireRole('admin'), validate(bulkSchema), ctrl.bulk);
router.get('/summary/:teacher_id', requireRole('admin'), ctrl.summary);
router.delete('/:id', requireRole('admin'), ctrl.remove);

module.exports = router;
