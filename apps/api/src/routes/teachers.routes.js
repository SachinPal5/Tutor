const { Router } = require('express');
const teachersController = require('../controllers/teachers.controller');
const { requireRole } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const { createTeacherSchema, updateTeacherSchema } = require('../schemas/teacher.schema');

const router = Router();

router.get('/', requireRole('admin'), teachersController.list);
router.get('/:id', requireRole('admin'), teachersController.getOne);
router.get('/:id/classes', requireRole('admin'), teachersController.getClasses);
router.post('/', requireRole('admin'), validate(createTeacherSchema), teachersController.create);
router.patch('/:id', requireRole('admin'), validate(updateTeacherSchema), teachersController.update);
router.delete('/:id', requireRole('admin'), teachersController.remove);

module.exports = router;
