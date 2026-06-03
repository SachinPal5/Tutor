const resourceLinksService = require('../services/resource_links.service');
const { createResourceLinkSchema, updateResourceLinkSchema } = require('../schemas/resource_link.schema');
const { AppError } = require('../middleware/errorHandler');

async function list(req, res, next) {
  try {
    const { chapter_id, subject_id, class_id, is_free } = req.query;
    const data = await resourceLinksService.listResourceLinks({ chapter_id, subject_id, class_id, is_free });
    res.json({ data });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const { error, value } = createResourceLinkSchema.validate(req.body);
    if (error) throw new AppError(error.details[0].message, 400);
    const data = await resourceLinksService.createResourceLink(value, req.user.id);
    res.status(201).json({ data });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const { error, value } = updateResourceLinkSchema.validate(req.body);
    if (error) throw new AppError(error.details[0].message, 400);
    const data = await resourceLinksService.updateResourceLink(req.params.id, value);
    res.json({ data });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const data = await resourceLinksService.deleteResourceLink(req.params.id);
    res.json(data);
  } catch (err) { next(err); }
}

module.exports = { list, create, update, remove };
