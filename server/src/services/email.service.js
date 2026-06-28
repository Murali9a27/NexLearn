const fs = require('fs');
const path = require('path');
const handlebars = require('handlebars');
const transporter = require('../config/mailer');

const TEMPLATE_DIR = path.join(__dirname, '..', 'templates', 'emails');
const templateCache = new Map();

const loadTemplate = (name) => {
  if (templateCache.has(name)) return templateCache.get(name);
  const file = path.join(TEMPLATE_DIR, `${name}.hbs`);
  const compiled = handlebars.compile(fs.readFileSync(file, 'utf8'));
  templateCache.set(name, compiled);
  return compiled;
};

const sendMail = async ({ to, subject, template, context }) => {
  const html = loadTemplate(template)(context);
  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
  });
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[mailer] sent ${template} to ${to} (id: ${info.messageId})`);
  }
  return info;
};

const sendWelcomeEmail = (user, verifyUrl) =>
  sendMail({
    to: user.email,
    subject: 'Welcome — confirm your email',
    template: 'welcome',
    context: { name: user.name, verifyUrl, year: new Date().getFullYear() },
  });

const sendVerificationEmail = (user, verifyUrl) =>
  sendMail({
    to: user.email,
    subject: 'Verify your email',
    template: 'verifyEmail',
    context: { name: user.name, verifyUrl, year: new Date().getFullYear() },
  });

const sendPasswordResetEmail = (user, resetUrl) =>
  sendMail({
    to: user.email,
    subject: 'Reset your password',
    template: 'resetPassword',
    context: { name: user.name, resetUrl, year: new Date().getFullYear() },
  });

module.exports = {
  sendMail,
  sendWelcomeEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
};
