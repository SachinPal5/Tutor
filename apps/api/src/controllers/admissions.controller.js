const admissionsService = require('../services/admissions.service');

async function list(req, res, next) {
  try {
    const { page = 0, limit = 20, status, search = '' } = req.query;
    const result = await admissionsService.listAdmissions({
      page: parseInt(page),
      limit: Math.min(parseInt(limit), 100),
      status, search,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const admission = await admissionsService.getAdmission(req.params.id);
    res.json(admission);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const admission = await admissionsService.createAdmission(req.body);
    res.status(201).json(admission);
  } catch (err) {
    next(err);
  }
}

async function review(req, res, next) {
  try {
    const admission = await admissionsService.reviewAdmission(req.params.id, req.body, req.user.id);
    res.json(admission);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getOne, create, review };
