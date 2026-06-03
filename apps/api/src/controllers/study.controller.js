const studyService = require('../services/study.service');

async function getClasses(req, res, next) {
  try {
    const data = await studyService.getPublicClasses();
    res.json({ data });
  } catch (err) { next(err); }
}

async function getSubjectsTree(req, res, next) {
  try {
    const { class_id } = req.query;
    if (!class_id) return res.status(400).json({ error: 'class_id is required' });
    const data = await studyService.getSubjectsWithChapters(class_id);
    res.json({ data });
  } catch (err) { next(err); }
}

async function getChapterContent(req, res, next) {
  try {
    const data = await studyService.getChapterContent(req.params.chapterId);
    res.json({ data });
  } catch (err) { next(err); }
}

module.exports = { getClasses, getSubjectsTree, getChapterContent };
