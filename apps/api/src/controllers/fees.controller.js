const feesService = require('../services/fees.service');

async function list(req, res, next) {
  try {
    const { page = 0, limit = 20, student_id, status, class_id, month, year } = req.query;
    const result = await feesService.listFees({
      page: parseInt(page),
      limit: Math.min(parseInt(limit), 100),
      student_id, status, class_id, month, year,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getPending(req, res, next) {
  try {
    const fees = await feesService.getPendingFees();
    res.json(fees);
  } catch (err) {
    next(err);
  }
}

async function getForStudent(req, res, next) {
  try {
    const fees = await feesService.getStudentFees(req.params.studentId);
    res.json(fees);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const fee = await feesService.createFee(req.body, req.user.id);
    res.status(201).json(fee);
  } catch (err) {
    next(err);
  }
}

async function bulkCreate(req, res, next) {
  try {
    const result = await feesService.bulkCreateFees(req.body, req.user.id);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const fee = await feesService.updateFee(req.params.id, req.body);
    res.json(fee);
  } catch (err) {
    next(err);
  }
}

async function getMyFees(req, res, next) {
  try {
    const { status, page = 0, limit = 50 } = req.query;
    const result = await feesService.getMyFees(req.user.id, { status, page: parseInt(page), limit: parseInt(limit) });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getTeacherFees(req, res, next) {
  try {
    const { status, class_id, page = 0, limit = 50 } = req.query;
    const result = await feesService.getTeacherFees(req.user.id, {
      status, class_id,
      page: parseInt(page),
      limit: Math.min(parseInt(limit), 200),
    });
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { list, getPending, getForStudent, getMyFees, getTeacherFees, create, bulkCreate, update };
