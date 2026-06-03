const chaptersService = require('../services/chapters.service');
const { createChapterSchema, updateChapterSchema } = require('../schemas/chapter.schema');
const { AppError } = require('../middleware/errorHandler');

async function list(req, res, next) {
  try {
    const { subject_id } = req.query;
    const data = await chaptersService.listChapters({ subject_id });
    res.json({ data });
  } catch (err) { next(err); }
}

async function getOne(req, res, next) {
  try {
    const data = await chaptersService.getChapter(req.params.id);
    res.json({ data });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const { error, value } = createChapterSchema.validate(req.body);
    if (error) throw new AppError(error.details[0].message, 400);
    const data = await chaptersService.createChapter(value);
    res.status(201).json({ data });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const { error, value } = updateChapterSchema.validate(req.body);
    if (error) throw new AppError(error.details[0].message, 400);
    const data = await chaptersService.updateChapter(req.params.id, value);
    res.json({ data });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const data = await chaptersService.deleteChapter(req.params.id);
    res.json(data);
  } catch (err) { next(err); }
}

module.exports = { list, getOne, create, update, remove };
