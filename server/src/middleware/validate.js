const ApiError = require('../utils/ApiError');

// Usage: router.post('/login', validate(loginSchema), controller)
// Schema shape: { body?: Joi.Schema, params?: Joi.Schema, query?: Joi.Schema }
const validate = (schema) => (req, res, next) => {
  const targets = ['body', 'params', 'query'];
  const errors = [];

  for (const target of targets) {
    if (!schema[target]) continue;
    const { error, value } = schema[target].validate(req[target], {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      error.details.forEach((d) =>
        errors.push({ field: d.path.join('.'), message: d.message.replace(/"/g, '') })
      );
    } else {
      req[target] = value;
    }
  }

  if (errors.length) return next(new ApiError(400, 'Validation failed', errors));
  next();
};

module.exports = validate;
