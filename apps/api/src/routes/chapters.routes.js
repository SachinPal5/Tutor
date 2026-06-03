const { Router } = require('express');
const chaptersController = require('../controllers/chapters.controller');
const { requireRole } = require('../middleware/requireAuth');

const router = Router();

router.get('/', chaptersController.list);
router.get('/:id', chaptersController.getOne);

router.post('/', requireRole('admin', 'teacher'), chaptersController.create);
router.patch('/:id', requireRole('admin', 'teacher'), chaptersController.update);
router.delete('/:id', requireRole('admin'), chaptersController.remove);

module.exports = router;
