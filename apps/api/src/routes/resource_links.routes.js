const { Router } = require('express');
const resourceLinksController = require('../controllers/resource_links.controller');
const { requireRole } = require('../middleware/requireAuth');

const router = Router();

router.get('/', resourceLinksController.list);

router.post('/', requireRole('admin', 'teacher'), resourceLinksController.create);
router.patch('/:id', requireRole('admin', 'teacher'), resourceLinksController.update);
router.delete('/:id', requireRole('admin', 'teacher'), resourceLinksController.remove);

module.exports = router;
