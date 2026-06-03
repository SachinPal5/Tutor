const { Router } = require('express');
const admissionsController = require('../controllers/admissions.controller');
const { requireRole, requireAuth } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const { createAdmissionSchema } = require('../schemas/admission.schema');
const Joi = require('joi');

const router = Router();

const reviewSchema = Joi.object({
  status: Joi.string().valid('approved', 'rejected', 'waitlisted').required(),
  admin_notes: Joi.string().max(1000).allow(null, '').optional(),
});

router.get('/', requireRole('admin'), admissionsController.list);
router.get('/:id', requireRole('admin'), admissionsController.getOne);
router.post('/', validate(createAdmissionSchema), admissionsController.create);
router.patch('/:id/review', requireRole('admin'), validate(reviewSchema), admissionsController.review);

module.exports = router;
