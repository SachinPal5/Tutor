const { Router } = require('express');
const coursesController = require('../controllers/courses.controller');
const { requireRole } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const { createCourseSchema, updateCourseSchema } = require('../schemas/course.schema');
const Joi = require('joi');

const router = Router();

const enrollSchema = Joi.object({
  student_id: Joi.string().uuid().required(),
  payment_id: Joi.string().uuid().allow(null).optional(),
});

router.get('/public', coursesController.listPublic);
router.get('/public/:id', coursesController.getPublicOne);
router.get('/', requireRole('admin', 'teacher', 'student'), coursesController.list);
router.get('/:id', requireRole('admin', 'teacher', 'student'), coursesController.getOne);
router.post('/', requireRole('admin'), validate(createCourseSchema), coursesController.create);
router.patch('/:id', requireRole('admin'), validate(updateCourseSchema), coursesController.update);
router.put('/:id/publish', requireRole('admin'), coursesController.publish);
router.delete('/:id', requireRole('admin'), coursesController.remove);
router.post('/:id/enroll', requireRole('admin'), validate(enrollSchema), coursesController.enroll);

module.exports = router;
