const { body, query } = require('express-validator');
const { validatePagination } = require('./commonValidator');

const categoryBodyRules = (isUpdate = false) => {
  const opt = (rule) => (isUpdate ? rule.optional() : rule);

  return [
    opt(
      body('name')
        .trim()
        .notEmpty()
        .withMessage('Category name is required.')
    )
      .isLength({ min: 2, max: 100 })
      .withMessage('Category name must be 2–100 characters.')
      .escape(),

    body('description')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Description cannot exceed 500 characters.'),

    body('image')
      .optional({ nullable: true })
      .isURL({ protocols: ['http', 'https'], require_protocol: true })
      .withMessage('Image must be a valid http/https URL.'),

    body('parent')
      .optional({ nullable: true })
      .isMongoId()
      .withMessage('Parent category must be a valid ID.'),

    body('isActive')
      .optional()
      .isBoolean()
      .withMessage('isActive must be a boolean.')
      .toBoolean(),
  ];
};

const createCategoryValidator = categoryBodyRules(false);
const updateCategoryValidator = categoryBodyRules(true);

const categoryQueryValidator = [
  ...validatePagination,
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term cannot exceed 100 characters.'),
  query('isActive')
    .optional()
    .isIn(['true', 'false'])
    .withMessage("isActive must be 'true' or 'false'."),
];

module.exports = { createCategoryValidator, updateCategoryValidator, categoryQueryValidator };
