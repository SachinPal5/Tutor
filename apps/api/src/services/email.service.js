const { Resend } = require('resend');
const logger = require('../lib/logger');

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendWelcomeEmail({ to, fullName, email, password }) {
  const { error } = await resend.emails.send({
    from: 'Tuition System <noreply@yourdomain.com>',
    to,
    subject: 'Welcome — Your Login Details',
    html: `
      <h2>Welcome, ${fullName}!</h2>
      <p>Your student account has been created.</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Temporary Password:</strong> ${password}</p>
      <p>Please log in and change your password immediately.</p>
    `,
  });

  if (error) {
    logger.error({ message: 'Welcome email failed', error: error.message, to });
  }
}

async function sendFeeReminderEmail({ to, fullName, amount, dueDate, feeType }) {
  const { error } = await resend.emails.send({
    from: 'Tuition System <noreply@yourdomain.com>',
    to,
    subject: `Fee Reminder — ${feeType} due ${dueDate}`,
    html: `
      <h2>Fee Reminder</h2>
      <p>Dear ${fullName},</p>
      <p>This is a reminder that your <strong>${feeType}</strong> fee of
         <strong>₹${amount}</strong> is due on <strong>${dueDate}</strong>.</p>
      <p>Please log in to your student portal to view and pay your fees.</p>
    `,
  });

  if (error) {
    logger.error({ message: 'Fee reminder email failed', error: error.message, to });
  }
}

module.exports = { sendWelcomeEmail, sendFeeReminderEmail };
