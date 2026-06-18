const { body } = require('express-validator');

// Reusable strong-password rule (8-72 chars, upper + lower + digit + special)
const strongPassword = (field) =>
  body(field)
    .trim()
    .isLength({ min: 8, max: 72 })
    .withMessage(`${field === 'newPassword' ? 'New password' : 'Password'} must be 8–72 characters.`)
    .matches(/[A-Z]/)
    .withMessage(`${field === 'newPassword' ? 'New password' : 'Password'} must contain at least one uppercase letter.`)
    .matches(/[a-z]/)
    .withMessage(`${field === 'newPassword' ? 'New password' : 'Password'} must contain at least one lowercase letter.`)
    .matches(/\d/)
    .withMessage(`${field === 'newPassword' ? 'New password' : 'Password'} must contain at least one number.`)
    .matches(/[@$!%*?&\-_#^]/)
    .withMessage(`${field === 'newPassword' ? 'New password' : 'Password'} must contain at least one special character (@$!%*?&-_#^).`);

const registerValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required.')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be 2–50 characters.')
    .matches(/^[a-zA-Z\s'\-\.]+$/)
    .withMessage('Name may only contain letters, spaces, hyphens, apostrophes, or dots.')
    .escape(),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail()
    .toLowerCase(),

  strongPassword('password'),

  body('role')
    .optional()
    .isIn(['admin', 'customer'])
    .withMessage("Role must be 'admin' or 'customer'."),
];

const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required.'),
];

const changePasswordValidator = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required.'),

  strongPassword('newPassword'),

  body('newPassword').custom((val, { req }) => {
    if (val === req.body.currentPassword) {
      throw new Error('New password must be different from the current password.');
    }
    return true;
  }),
];

module.exports = { registerValidator, loginValidator, changePasswordValidator };
