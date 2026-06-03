const taService = require('../services/teacher_attendance.service');

async function list(req, res, next) {
  try {
    const { teacher_id, from_date, to_date, status, page = 0, limit = 100 } = req.query;
    const rows = await taService.listTeacherAttendance({
      teacher_id, from_date, to_date, status,
      page: parseInt(page), limit: parseInt(limit),
    });
    res.json(rows);
  } catch (err) { next(err); }
}

async function upsert(req, res, next) {
  try {
    const record = await taService.upsertAttendance(req.body);
    res.status(201).json(record);
  } catch (err) { next(err); }
}

async function bulk(req, res, next) {
  try {
    const records = await taService.bulkUpsert(req.body.records);
    res.status(201).json(records);
  } catch (err) { next(err); }
}

async function summary(req, res, next) {
  try {
    const { teacher_id } = req.params;
    const { year = new Date().getFullYear(), month = new Date().getMonth() + 1 } = req.query;
    const result = await taService.getTeacherAttendanceSummary(teacher_id, parseInt(year), parseInt(month));
    res.json(result);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const result = await taService.deleteAttendance(req.params.id);
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { list, upsert, bulk, summary, remove };
