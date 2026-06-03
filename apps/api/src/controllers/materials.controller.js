const materialsService = require('../services/materials.service');

async function list(req, res, next) {
  try {
    const { page = 0, limit = 20, class_id, search = '' } = req.query;
    const result = await materialsService.listMaterials({
      page: parseInt(page),
      limit: Math.min(parseInt(limit), 100),
      class_id, search,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const material = await materialsService.getMaterial(req.params.id);
    res.json(material);
  } catch (err) {
    next(err);
  }
}

async function listPublic(req, res, next) {
  try {
    const { page = 0, limit = 20, class_id, search = '' } = req.query;
    const result = await materialsService.listPublicMaterials({
      page: parseInt(page),
      limit: Math.min(parseInt(limit), 100),
      class_id,
      search,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { title, description, class_id, is_free } = req.body;
    const material = await materialsService.createMaterial(
      { title, description, class_id, is_free: is_free !== 'false' },
      req.file,
      req.user.id
    );
    res.status(201).json(material);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const material = await materialsService.updateMaterial(req.params.id, req.body);
    res.json(material);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await materialsService.deleteMaterial(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getOne, listPublic, create, update, remove };
