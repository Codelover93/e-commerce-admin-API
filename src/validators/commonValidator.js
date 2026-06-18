const { param, query } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Validates a MongoDB ObjectId route parameter.
 * @param {string} fieldName - The param name (default: 'id')
 */
const validateObjectId = (fieldName = 'id') => [
  param(fieldName)
    .trim()
    .custom((val) => {
      if (!mongoose.Types.ObjectId.isValid(val)) {
        throw new Error(`Invalid ${fieldName} — must be a valid MongoDB ObjectId.`);
      }
      return true;
    }),
];

/**
 * Standard pagination query validators.
 * Enforces page >= 1, limit 1-100.
 */
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer.')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100.')
    .toInt(),
];

/**
 * Validates sort direction query param.
 */
const validateSortOrder = [
  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage("Sort order must be 'asc' or 'desc'."),
];

module.exports = { validateObjectId, validatePagination, validateSortOrder };
