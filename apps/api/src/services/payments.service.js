const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');

async function listPayments({ page = 0, limit = 20, student_id, month, year, payment_method } = {}) {
  const offset = page * limit;
  const conditions = ['1=1'];
  const params = [];

  if (student_id) { params.push(student_id); conditions.push(`p.student_id = $${params.length}`); }
  if (payment_method) { params.push(payment_method); conditions.push(`p.payment_method = $${params.length}`); }
  if (month && year) {
    params.push(year, month);
    conditions.push(`EXTRACT(YEAR FROM p.payment_date) = $${params.length - 1} AND EXTRACT(MONTH FROM p.payment_date) = $${params.length}`);
  }

  const where = conditions.join(' AND ');
  params.push(limit, offset);

  const { rows } = await db.query(
    `SELECT p.*, u.full_name AS student_name
     FROM public.payments p
     JOIN public.students s ON s.id = p.student_id
     JOIN public.users u ON u.id = s.user_id
     WHERE ${where}
     ORDER BY p.payment_date DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const countParams = params.slice(0, params.length - 2);
  const { rows: countRows } = await db.query(
    `SELECT COUNT(*) FROM public.payments p WHERE ${where}`,
    countParams
  );

  return { data: rows, total: parseInt(countRows[0].count), page, limit };
}

async function getReceipt(paymentId) {
  const { rows } = await db.query(
    `SELECT p.*, u.full_name AS student_name, u.email AS student_email, u.phone AS student_phone,
            array_agg(json_build_object('fee_id', fp.fee_id, 'amount', fp.amount, 'fee_type', f.fee_type, 'description', f.description)) AS fee_details
     FROM public.payments p
     JOIN public.students s ON s.id = p.student_id
     JOIN public.users u ON u.id = s.user_id
     LEFT JOIN public.fee_payments fp ON fp.payment_id = p.id
     LEFT JOIN public.fees f ON f.id = fp.fee_id
     WHERE p.id = $1
     GROUP BY p.id, u.full_name, u.email, u.phone`,
    [paymentId]
  );
  if (!rows[0]) throw new AppError('Payment not found', 404);
  return rows[0];
}

async function recordPayment(data, receivedBy) {
  const { student_id, amount, payment_method, payment_date, fee_ids, notes, transaction_ref } = data;

  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const { rows: paymentRows } = await client.query(
      `INSERT INTO public.payments (student_id, amount, payment_method, payment_date, received_by, notes, transaction_id, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'success') RETURNING *`,
      [student_id, amount, payment_method, payment_date, receivedBy, notes || null, transaction_ref || null]
    );
    const payment = paymentRows[0];

    let remaining = parseFloat(amount);

    for (const feeId of fee_ids) {
      const { rows: feeRows } = await client.query(
        `SELECT id, amount, (SELECT COALESCE(SUM(fp.amount),0) FROM public.fee_payments fp WHERE fp.fee_id = fees.id) AS paid
         FROM public.fees WHERE id = $1`,
        [feeId]
      );
      if (!feeRows[0]) continue;

      const fee = feeRows[0];
      const outstanding = parseFloat(fee.amount) - parseFloat(fee.paid);
      const toApply = Math.min(remaining, outstanding);
      remaining -= toApply;

      await client.query(
        `INSERT INTO public.fee_payments (fee_id, payment_id, amount) VALUES ($1, $2, $3)`,
        [feeId, payment.id, toApply]
      );

      const newPaid = parseFloat(fee.paid) + toApply;
      let newStatus = 'partial';
      if (newPaid >= parseFloat(fee.amount)) newStatus = 'paid';

      await client.query(
        'UPDATE public.fees SET status = $1 WHERE id = $2',
        [newStatus, feeId]
      );
    }

    await client.query('COMMIT');
    return payment;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { listPayments, getReceipt, recordPayment };
