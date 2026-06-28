const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Verify connection on boot in non-test envs
if (process.env.NODE_ENV !== 'test') {
  transporter.verify((err) => {
    if (err) console.error('[mailer] SMTP verification failed:', err.message);
    else console.log('[mailer] SMTP ready');
  });
}

module.exports = transporter;
