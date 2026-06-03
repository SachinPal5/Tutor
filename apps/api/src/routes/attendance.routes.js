const { Router } = require('express');
const attendanceController = require('../controllers/attendance.controller');
const { requireRole } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const { markAttendanceSchema } = require('../schemas/attendance.schema');
const Joi = require('joi');

const router = Router();

const markSingleSchema = Joi.object({
  student_id: Joi.string().uuid().required(),
  class_id: Joi.string().uuid().required(),
  date: Joi.string().isoDate().required(),
  status: Joi.string().valid('present', 'absent', 'late', 'excused').required(),
  notes: Joi.string().max(300).allow(null, '').optional(),
});

router.post('/mark', requireRole('admin', 'teacher'), validate(markAttendanceSchema), attendanceController.mark);
router.post('/mark-single', requireRole('admin', 'teacher'), validate(markSingleSchema), attendanceController.markSingle);
router.get('/my', requireRole('student'), attendanceController.getMyAttendance);
router.get('/', requireRole('admin', 'teacher'), attendanceController.get);
router.get('/student/:studentId', requireRole('admin', 'teacher', 'student'), attendanceController.getForStudent);
router.get('/report/:classId', requireRole('admin', 'teacher'), attendanceController.getReport);

module.exports = router;
