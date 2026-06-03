const { Router } = require('express');
const materialsController = require('../controllers/materials.controller');
const { requireRole } = require('../middleware/requireAuth');
const { uploadMaterial } = require('../middleware/upload');

const router = Router();

router.get('/public', materialsController.listPublic);
router.get('/', requireRole('admin', 'teacher', 'student'), materialsController.list);
router.get('/:id', requireRole('admin', 'teacher', 'student'), materialsController.getOne);
router.post('/', requireRole('admin', 'teacher'), uploadMaterial.single('file'), materialsController.create);
router.patch('/:id', requireRole('admin', 'teacher'), materialsController.update);
router.delete('/:id', requireRole('admin'), materialsController.remove);

module.exports = router;
