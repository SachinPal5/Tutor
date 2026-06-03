const { Router } = require('express');
const studyController = require('../controllers/study.controller');

const router = Router();

// All public — no auth required
router.get('/classes', studyController.getClasses);
router.get('/tree', studyController.getSubjectsTree);
router.get('/chapter/:chapterId/content', studyController.getChapterContent);

module.exports = router;
