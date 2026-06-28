const Joi = require('joi');

const updateProfileSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(80),
    phone: Joi.string().allow('').max(20),
    bio: Joi.string().allow('').max(500),
  }).min(1), // at least one field must be present
};

const changeRoleSchema = {
  params: Joi.object({ id: Joi.string().hex().length(24).required() }),
  body: Joi.object({
    role: Joi.string().valid('student', 'instructor', 'admin').required(),
  }),
};

const userIdParam = {
  params: Joi.object({ id: Joi.string().hex().length(24).required() }),
};

const listUsersSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    search: Joi.string().allow('').max(100),
    role: Joi.string().valid('student', 'instructor', 'admin'),
    isActive: Joi.boolean(),
    sort: Joi.string().valid('newest', 'oldest', 'name').default('newest'),
  }),
};

module.exports = {
  updateProfileSchema,
  changeRoleSchema,
  userIdParam,
  listUsersSchema,
};
