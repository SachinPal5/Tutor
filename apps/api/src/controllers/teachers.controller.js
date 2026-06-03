const teachersService = require('../services/teachers.service');

async function list(req, res, next) {
  try {
    const { page = 0, limit = 20, search = '', is_active } = req.query;
    const result = await teachersService.listTeachers({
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
    const teacher = await teachersService.getTeacher(req.params.id);
    res.json(teacher);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const teacher = await teachersService.createTeacher(req.body);
    res.status(201).json(teacher);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const teacher = await teachersService.updateTeacher(req.params.id, req.body);
    res.json(teacher);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await teachersService.deleteTeacher(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getClasses(req, res, next) {
  try {
    const classes = await teachersService.getTeacherClasses(req.params.id);
    res.json(classes);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getOne, create, update, remove, getClasses };
