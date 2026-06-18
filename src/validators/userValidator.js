const { body, query } = require('express-validator');
const { validatePagination, validateSortOrder } = require('./commonValidator');

const ALLOWED_SORT_FIELDS = ['createdAt', 'updatedAt', 'name', 'email'];

const updateUserValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be 2–100 characters.')
    .matches(/^[a-zA-Z\s'\-\.]+$/)
    .withMessage('Name may only contain letters, spaces, hyphens, apostrophes, or dots.')
    .escape(),

  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail()
    .toLowerCase(),

  body('phone')
    .optional({ nullable: true })
    .trim()
    .matches(/^\+?[1-9]\d{9,14}$/)
    .withMessage('Phone must be a valid international number (e.g. +919876543210).'),

  body('role')
    .optional()
    .isIn(['admin', 'customer'])
    .withMessage("Role must be 'admin' or 'customer'."),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean.')
    .toBoolean(),

  // Nested address fields
  body('address.street')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Street address cannot exceed 200 characters.')
    .escape(),
  body('address.city')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('City must be 1–100 characters.')
    .escape(),
  body('address.state')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('State must be 1–100 characters.')
    .escape(),
  body('address.postalCode')
    .optional()
    .trim()
    .matches(/^[A-Z0-9\s\-]{3,10}$/i)
    .withMessage('Postal code must be 3–10 alphanumeric characters.'),
  body('address.country')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Country must be 2–100 characters.')
    .escape(),
];

const userQueryValidator = [
  ...validatePagination,
  ...validateSortOrder,
  query('sortBy')
    .optional()
    .isIn(ALLOWED_SORT_FIELDS)
    .withMessage(`sortBy must be one of: ${ALLOWED_SORT_FIELDS.join(', ')}.`),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term cannot exceed 100 characters.'),
  query('role')
    .optional()
    .isIn(['admin', 'customer'])
    .withMessage("role must be 'admin' or 'customer'."),
  query('isActive')
    .optional()
    .isIn(['true', 'false'])
    .withMessage("isActive must be 'true' or 'false'."),
];

module.exports = { updateUserValidator, userQueryValidator };
