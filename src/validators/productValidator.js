const { body, query } = require('express-validator');
const { validatePagination, validateSortOrder } = require('./commonValidator');

const ALLOWED_SORT_FIELDS = ['createdAt', 'updatedAt', 'name', 'price', 'stock'];

const productBodyRules = (isUpdate = false) => {
  const opt = (rule) => (isUpdate ? rule.optional() : rule);

  return [
    opt(
      body('name')
        .trim()
        .notEmpty()
        .withMessage('Product name is required.')
    )
      .isLength({ min: 2, max: 200 })
      .withMessage('Product name must be 2–200 characters.')
      .escape(),

    body('description')
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage('Description cannot exceed 2000 characters.'),

    opt(
      body('price')
        .notEmpty()
        .withMessage('Price is required.')
    )
      .isFloat({ min: 0.01, max: 9_999_999.99 })
      .withMessage('Price must be between 0.01 and 9,999,999.99.')
      .toFloat(),

    body('discountPrice')
      .optional({ nullable: true })
      .isFloat({ min: 0 })
      .withMessage('Discount price must be a non-negative number.')
      .toFloat()
      .custom((discountPrice, { req }) => {
        const price = parseFloat(req.body.price);
        if (!isNaN(price) && discountPrice >= price) {
          throw new Error('Discount price must be less than the regular price.');
        }
        return true;
      }),

    opt(
      body('stock')
        .notEmpty()
        .withMessage('Stock is required.')
    )
      .isInt({ min: 0, max: 999_999 })
      .withMessage('Stock must be an integer between 0 and 999,999.')
      .toInt(),

    body('sku')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('SKU must be 2–50 characters.')
      .matches(/^[A-Z0-9\-_]+$/i)
      .withMessage('SKU may only contain letters, numbers, hyphens, or underscores.')
      .toUpperCase(),

    // images array — max 10
    body('images')
      .optional()
      .isArray({ max: 10 })
      .withMessage('A maximum of 10 images are allowed.'),
    body('images.*.url')
      .isURL({ protocols: ['http', 'https'], require_protocol: true })
      .withMessage('Each image must have a valid http/https URL.'),
    body('images.*.alt')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Image alt text cannot exceed 200 characters.'),

    opt(
      body('category')
        .notEmpty()
        .withMessage('Category is required.')
    )
      .isMongoId()
      .withMessage('Category must be a valid ID.'),

    // tags array — max 20, each 1-30 chars
    body('tags')
      .optional()
      .isArray({ max: 20 })
      .withMessage('A maximum of 20 tags are allowed.'),
    body('tags.*')
      .trim()
      .isLength({ min: 1, max: 30 })
      .withMessage('Each tag must be 1–30 characters.')
      .toLowerCase(),

    body('isFeatured')
      .optional()
      .isBoolean()
      .withMessage('isFeatured must be a boolean.')
      .toBoolean(),

    body('isActive')
      .optional()
      .isBoolean()
      .withMessage('isActive must be a boolean.')
      .toBoolean(),
  ];
};

const createProductValidator = productBodyRules(false);
const updateProductValidator = productBodyRules(true);

const updateStockValidator = [
  body('stock')
    .notEmpty()
    .withMessage('Stock is required.')
    .isInt({ min: 0, max: 999_999 })
    .withMessage('Stock must be an integer between 0 and 999,999.')
    .toInt(),
];

const productQueryValidator = [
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
  query('category')
    .optional()
    .isMongoId()
    .withMessage('Category filter must be a valid ID.'),
  query('isActive')
    .optional()
    .isIn(['true', 'false'])
    .withMessage("isActive must be 'true' or 'false'."),
  query('isFeatured')
    .optional()
    .isIn(['true', 'false'])
    .withMessage("isFeatured must be 'true' or 'false'."),
];

module.exports = { createProductValidator, updateProductValidator, updateStockValidator, productQueryValidator };
