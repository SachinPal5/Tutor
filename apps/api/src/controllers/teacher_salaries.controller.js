const salaryService = require('../services/teacher_salaries.service');
const logger = require('../lib/logger');

async function list(req, res, next) {
  try {
    const { teacher_id, month, year, status, page = 0, limit = 50 } = req.query;
    const result = await salaryService.listSalaries({
      teacher_id, month: month ? parseInt(month) : undefined,
      year: year ? parseInt(year) : undefined, status,
      page: parseInt(page), limit: parseInt(limit),
    });
    res.json(result);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const salary = await salaryService.createSalary(req.body);
    logger.info(`Salary record created for teacher ${req.body.teacher_id}`);
    res.status(201).json(salary);
  } catch (err) { next(err); }
}

async function markPaid(req, res, next) {
  try {
    const salary = await salaryService.markPaid(req.params.id);
    res.json(salary);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const result = await salaryService.deleteSalary(req.params.id);
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { list, create, markPaid, remove };
