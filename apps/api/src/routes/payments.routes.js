const { Router } = require('express');
const paymentsController = require('../controllers/payments.controller');
const { requireRole } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const { createPaymentSchema } = require('../schemas/payment.schema');

const router = Router();

router.get('/', requireRole('admin'), paymentsController.list);
router.get('/receipt/:paymentId', requireRole('admin'), paymentsController.getReceipt);
router.post('/', requireRole('admin'), validate(createPaymentSchema), paymentsController.create);

module.exports = router;
