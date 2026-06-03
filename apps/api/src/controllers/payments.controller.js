const paymentsService = require('../services/payments.service');

async function list(req, res, next) {
  try {
    const { page = 0, limit = 20, student_id, month, year, payment_method } = req.query;
    const result = await paymentsService.listPayments({
      page: parseInt(page),
      limit: Math.min(parseInt(limit), 100),
      student_id, month, year, payment_method,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getReceipt(req, res, next) {
  try {
    const receipt = await paymentsService.getReceipt(req.params.paymentId);
    res.json(receipt);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const payment = await paymentsService.recordPayment(req.body, req.user.id);
    res.status(201).json(payment);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getReceipt, create };
