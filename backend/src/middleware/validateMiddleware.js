const { validationResult } = require('express-validator');

/**
 * Checks express-validator results and returns 400 with readable validation errors.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const formatted = errors.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return res.status(400).json({
    success: false,
    message: formatted[0]?.message || 'Validation failed',
    data: { errors: formatted },
  });
};

module.exports = validate;
