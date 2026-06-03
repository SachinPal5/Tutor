const attendanceService = require('../services/attendance.service');

async function mark(req, res, next) {
  try {
    const result = await attendanceService.markAttendance({ ...req.body, markedBy: req.user.id });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function markSingle(req, res, next) {
  try {
    const result = await attendanceService.markSingle({ ...req.body, markedBy: req.user.id });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function get(req, res, next) {
  try {
    const { class_id, date, month, year } = req.query;
    const records = await attendanceService.getAttendance({ class_id, date, month, year });
    res.json(records);
  } catch (err) {
    next(err);
  }
}

async function getForStudent(req, res, next) {
  try {
    const { class_id, month, year } = req.query;
    const records = await attendanceService.getStudentAttendance(req.params.studentId, { class_id, month, year });
    res.json(records);
  } catch (err) {
    next(err);
  }
}

async function getReport(req, res, next) {
  try {
    const { month, year } = req.query;
    const report = await attendanceService.getClassReport(req.params.classId, { month, year });
    res.json(report);
  } catch (err) {
    next(err);
  }
}

async function getMyAttendance(req, res, next) {
  try {
    const { class_id, month, year } = req.query;
    const records = await attendanceService.getMyAttendance(req.user.id, { class_id, month, year });
    res.json(records);
  } catch (err) {
    next(err);
  }
}

module.exports = { mark, markSingle, get, getForStudent, getMyAttendance, getReport };
