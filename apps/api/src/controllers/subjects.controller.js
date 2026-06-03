const subjectsService = require('../services/subjects.service');
const { createSubjectSchema, updateSubjectSchema } = require('../schemas/subject.schema');
const { AppError } = require('../middleware/errorHandler');

async function list(req, res, next) {
  try {
    const { class_id, include_inactive } = req.query;
    const data = await subjectsService.listSubjects({ class_id, include_inactive: include_inactive === 'true' });
    res.json({ data });
  } catch (err) { next(err); }
}

async function getOne(req, res, next) {
  try {
    const data = await subjectsService.getSubject(req.params.id);
    res.json({ data });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const { error, value } = createSubjectSchema.validate(req.body);
    if (error) throw new AppError(error.details[0].message, 400);
    const data = await subjectsService.createSubject(value);
    res.status(201).json({ data });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const { error, value } = updateSubjectSchema.validate(req.body);
    if (error) throw new AppError(error.details[0].message, 400);
    const data = await subjectsService.updateSubject(req.params.id, value);
    res.json({ data });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const data = await subjectsService.deleteSubject(req.params.id);
    res.json(data);
  } catch (err) { next(err); }
}

module.exports = { list, getOne, create, update, remove };
