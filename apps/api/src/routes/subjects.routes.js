const { Router } = require('express');
const subjectsController = require('../controllers/subjects.controller');
const { requireRole } = require('../middleware/requireAuth');

const router = Router();

// Public read — no auth required for browsing study content
router.get('/', subjectsController.list);
router.get('/:id', subjectsController.getOne);

// Staff only — create/update/delete
router.post('/', requireRole('admin', 'teacher'), subjectsController.create);
router.patch('/:id', requireRole('admin', 'teacher'), subjectsController.update);
router.delete('/:id', requireRole('admin'), subjectsController.remove);

module.exports = router;
