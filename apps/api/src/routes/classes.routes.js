const { Router } = require('express');
const classesController = require('../controllers/classes.controller');
const { requireRole } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const { createClassSchema, updateClassSchema } = require('../schemas/class.schema');
const Joi = require('joi');

const router = Router();

const enrollSchema = Joi.object({ student_id: Joi.string().uuid().required() });
const assignTeacherSchema = Joi.object({ teacher_id: Joi.string().uuid().required() });

router.get('/my', requireRole('student'), classesController.getMyClasses);
router.get('/', requireRole('admin', 'teacher'), classesController.list);
router.get('/:id', requireRole('admin', 'teacher', 'student'), classesController.getOne);
router.get('/:id/students', requireRole('admin', 'teacher'), classesController.getStudents);
router.get('/:id/teachers', requireRole('admin'), classesController.getTeachers);

router.post('/', requireRole('admin'), validate(createClassSchema), classesController.create);
router.patch('/:id', requireRole('admin'), validate(updateClassSchema), classesController.update);
router.delete('/:id', requireRole('admin'), classesController.remove);

router.post('/:id/enroll', requireRole('admin'), validate(enrollSchema), classesController.enroll);
router.delete('/:id/enroll/:studentId', requireRole('admin'), classesController.unenroll);

router.post('/:id/assign-teacher', requireRole('admin'), validate(assignTeacherSchema), classesController.assignTeacher);
router.delete('/:id/assign-teacher/:teacherId', requireRole('admin'), classesController.unassignTeacher);

module.exports = router;
