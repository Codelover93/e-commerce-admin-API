const { body, query } = require('express-validator');
const { validatePagination, validateSortOrder } = require('./commonValidator');

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];
const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'];
const ALLOWED_SORT_FIELDS = ['createdAt', 'updatedAt', 'totalAmount', 'orderStatus'];

const updateOrderStatusValidator = [
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Order status is required.')
    .isIn(ORDER_STATUSES)
    .withMessage(`Status must be one of: ${ORDER_STATUSES.join(', ')}.`),

  body('note')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Note cannot exceed 500 characters.')
    .escape(),
];

const updatePaymentStatusValidator = [
  body('paymentStatus')
    .trim()
    .notEmpty()
    .withMessage('Payment status is required.')
    .isIn(PAYMENT_STATUSES)
    .withMessage(`Payment status must be one of: ${PAYMENT_STATUSES.join(', ')}.`),
];

const orderQueryValidator = [
  ...validatePagination,
  ...validateSortOrder,
  query('sortBy')
    .optional()
    .isIn(ALLOWED_SORT_FIELDS)
    .withMessage(`sortBy must be one of: ${ALLOWED_SORT_FIELDS.join(', ')}.`),
  query('orderStatus')
    .optional()
    .isIn(ORDER_STATUSES)
    .withMessage(`orderStatus must be one of: ${ORDER_STATUSES.join(', ')}.`),
  query('paymentStatus')
    .optional()
    .isIn(PAYMENT_STATUSES)
    .withMessage(`paymentStatus must be one of: ${PAYMENT_STATUSES.join(', ')}.`),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Search term cannot exceed 50 characters.'),
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('startDate must be a valid ISO 8601 date (e.g. 2024-01-01).')
    .toDate(),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('endDate must be a valid ISO 8601 date.')
    .toDate()
    .custom((endDate, { req }) => {
      if (req.query.startDate && endDate < new Date(req.query.startDate)) {
        throw new Error('endDate must be greater than or equal to startDate.');
      }
      return true;
    }),
];

module.exports = { updateOrderStatusValidator, updatePaymentStatusValidator, orderQueryValidator };
