const { validationResult } = require('express-validator');
const { errorResponse } = require('../utils/apiResponse');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map(({ path, msg, value }) => ({
      field: path,
      message: msg,
      // Omit sensitive values (passwords) and undefined values from the response
      ...(value !== undefined && value !== '' && !String(path).toLowerCase().includes('password') && { received: value }),
    }));
    return errorResponse(res, 422, 'Validation failed.', formatted);
  }
  next();
};

module.exports = validate;
