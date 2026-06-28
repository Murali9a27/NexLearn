const Joi = require('joi');

const password = Joi.string()
  .min(8)
  .max(128)
  .pattern(/[a-z]/, 'lowercase')
  .pattern(/[A-Z]/, 'uppercase')
  .pattern(/[0-9]/, 'number')
  .messages({
    'string.pattern.name': 'Password must contain at least one {#name} character',
    'string.min': 'Password must be at least 8 characters',
  });

const email = Joi.string().email().lowercase().trim();

const registerSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(80).required(),
    email: email.required(),
    password: password.required(),
    role: Joi.string().valid('student', 'instructor').default('student'),
  }),
};

const loginSchema = {
  body: Joi.object({
    email: email.required(),
    password: Joi.string().required(),
  }),
};

const forgotPasswordSchema = {
  body: Joi.object({ email: email.required() }),
};

const resetPasswordSchema = {
  params: Joi.object({ token: Joi.string().hex().length(64).required() }),
  body: Joi.object({ password: password.required() }),
};

const changePasswordSchema = {
  body: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: password.required(),
  }),
};

const verifyEmailSchema = {
  params: Joi.object({ token: Joi.string().hex().length(64).required() }),
};

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  verifyEmailSchema,
};
