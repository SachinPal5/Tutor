const { Router } = require('express');
const { requireAuth, requireRole } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const Joi = require('joi');
const ctrl = require('../controllers/enquiries.controller');

const router = Router();

const createSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().min(7).required(),
  class_interest: Joi.string().allow('', null).optional(),
  subject_interest: Joi.string().allow('', null).optional(),
  message: Joi.string().allow('', null).optional(),
  source: Joi.string().default('website'),
});

const updateSchema = Joi.object({
  status: Joi.string().valid('new', 'contacted', 'enrolled', 'closed').optional(),
  admin_notes: Joi.string().allow('', null).optional(),
});

// Public — no auth required
router.post('/', validate(createSchema), ctrl.create);

// Admin only
router.get('/', requireAuth, requireRole('admin'), ctrl.list);
router.get('/:id', requireAuth, requireRole('admin'), ctrl.getOne);
router.patch('/:id', requireAuth, requireRole('admin'), validate(updateSchema), ctrl.update);
router.delete('/:id', requireAuth, requireRole('admin'), ctrl.remove);

module.exports = router;
