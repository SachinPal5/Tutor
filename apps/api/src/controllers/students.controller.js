const studentsService = require('../services/students.service');

async function list(req, res, next) {
  try {
    const { page = 0, limit = 20, search = '', is_active } = req.query;
    const result = await studentsService.listStudents({
      page: parseInt(page),
      limit: Math.min(parseInt(limit), 100),
      search,
      isActive: is_active !== undefined ? is_active === 'true' : undefined,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const student = await studentsService.getStudent(req.params.id);
    res.json(student);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const student = await studentsService.createStudent(req.body);
    res.status(201).json(student);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const student = await studentsService.updateStudent(req.params.id, req.body);
    res.json(student);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await studentsService.deleteStudent(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const student = await studentsService.getStudentByUserId(req.user.id);
    res.json(student);
  } catch (err) {
    next(err);
  }
}

async function updateMe(req, res, next) {
  try {
    const student = await studentsService.updateStudentByUserId(req.user.id, req.body);
    res.json(student);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getOne, create, update, remove, getMe, updateMe };
