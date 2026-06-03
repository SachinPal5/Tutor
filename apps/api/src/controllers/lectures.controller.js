const lecturesService = require('../services/lectures.service');

async function list(req, res, next) {
  try {
    const { page = 0, limit = 20, course_id, class_id } = req.query;
    const result = await lecturesService.listLectures({
      page: parseInt(page),
      limit: Math.min(parseInt(limit), 100),
      course_id, class_id,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const lecture = await lecturesService.getLecture(req.params.id);
    res.json(lecture);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const lecture = await lecturesService.createLecture(req.body, req.file, req.user.id);
    res.status(201).json(lecture);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const lecture = await lecturesService.updateLecture(req.params.id, req.body);
    res.json(lecture);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await lecturesService.deleteLecture(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getVideoUrl(req, res, next) {
  try {
    const result = await lecturesService.getSignedUrl(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getOne, create, update, remove, getVideoUrl };
