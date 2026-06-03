const { Router } = require('express');
const lecturesController = require('../controllers/lectures.controller');
const { requireRole } = require('../middleware/requireAuth');
const { uploadVideo } = require('../middleware/upload');

const router = Router();

router.get('/', requireRole('admin', 'teacher', 'student'), lecturesController.list);
router.get('/:id', requireRole('admin', 'teacher', 'student'), lecturesController.getOne);
router.get('/:id/video-url', requireRole('admin', 'teacher', 'student'), lecturesController.getVideoUrl);
router.post('/', requireRole('admin', 'teacher'), uploadVideo.single('file'), lecturesController.create);
router.patch('/:id', requireRole('admin', 'teacher'), lecturesController.update);
router.delete('/:id', requireRole('admin'), lecturesController.remove);

module.exports = router;
