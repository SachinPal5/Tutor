const coursesService = require('../services/courses.service');

async function list(req, res, next) {
  try {
    const { page = 0, limit = 20, search = '', is_published } = req.query;
    const result = await coursesService.listCourses({
      page: parseInt(page),
      limit: Math.min(parseInt(limit), 100),
      search,
      isPublished: is_published !== undefined ? is_published === 'true' : undefined,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const course = await coursesService.getCourse(req.params.id);
    res.json(course);
  } catch (err) {
    next(err);
  }
}

async function listPublic(req, res, next) {
  try {
    const { page = 0, limit = 20, search = '' } = req.query;
    const result = await coursesService.listCourses({
      page: parseInt(page),
      limit: Math.min(parseInt(limit), 100),
      search,
      isPublished: true,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getPublicOne(req, res, next) {
  try {
    const course = await coursesService.getPublicCourse(req.params.id);
    res.json(course);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const course = await coursesService.createCourse(req.body, req.user.id);
    res.status(201).json(course);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const course = await coursesService.updateCourse(req.params.id, req.body);
    res.json(course);
  } catch (err) {
    next(err);
  }
}

async function publish(req, res, next) {
  try {
    const course = await coursesService.publishCourse(req.params.id);
    res.json(course);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await coursesService.deleteCourse(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function enroll(req, res, next) {
  try {
    const { student_id, payment_id } = req.body;
    const result = await coursesService.enrollStudent(req.params.id, student_id, payment_id);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  list,
  getOne,
  listPublic,
  getPublicOne,
  create,
  update,
  publish,
  remove,
  enroll,
};
