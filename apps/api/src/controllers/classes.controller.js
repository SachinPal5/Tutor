const classesService = require('../services/classes.service');

async function list(req, res, next) {
  try {
    const { page = 0, limit = 20, search = '', is_active } = req.query;
    const teacherId = req.user.role === 'teacher' ? await getTeacherIdForUser(req.user.id) : undefined;
    const result = await classesService.listClasses({
      page: parseInt(page),
      limit: Math.min(parseInt(limit), 100),
      search,
      isActive: is_active !== undefined ? is_active === 'true' : undefined,
      teacherId,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const cls = await classesService.getClass(req.params.id);
    res.json(cls);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const cls = await classesService.createClass(req.body, req.user.id);
    res.status(201).json(cls);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const cls = await classesService.updateClass(req.params.id, req.body);
    res.json(cls);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await classesService.deleteClass(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getStudents(req, res, next) {
  try {
    const { page = 0, limit = 20, search = '' } = req.query;
    const result = await classesService.getClassStudents(req.params.id, {
      page: parseInt(page),
      limit: Math.min(parseInt(limit), 100),
      search,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getTeachers(req, res, next) {
  try {
    const teachers = await classesService.getClassTeachers(req.params.id);
    res.json(teachers);
  } catch (err) {
    next(err);
  }
}

async function enroll(req, res, next) {
  try {
    const result = await classesService.enrollStudent(req.params.id, req.body.student_id, req.user.id);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function unenroll(req, res, next) {
  try {
    const result = await classesService.unenrollStudent(req.params.id, req.params.studentId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function assignTeacher(req, res, next) {
  try {
    const result = await classesService.assignTeacher(req.params.id, req.body.teacher_id, req.user.id);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function unassignTeacher(req, res, next) {
  try {
    const result = await classesService.unassignTeacher(req.params.id, req.params.teacherId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getTeacherIdForUser(userId) {
  const db = require('../lib/db');
  const { rows } = await db.query('SELECT id FROM public.teachers WHERE user_id = $1', [userId]);
  return rows[0]?.id;
}

async function getMyClasses(req, res, next) {
  try {
    const classes = await classesService.getMyClasses(req.user.id);
    res.json({ data: classes, total: classes.length });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getOne, getMyClasses, create, update, remove, getStudents, getTeachers, enroll, unenroll, assignTeacher, unassignTeacher };
