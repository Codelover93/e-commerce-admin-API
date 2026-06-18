const express = require('express');
const { register, login, getMe, changePassword } = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { authLimiter, registerLimiter } = require('../middleware/rateLimiter');
const { registerValidator, loginValidator, changePasswordValidator } = require('../validators/authValidator');

const router = express.Router();

router.post('/register', registerLimiter, registerValidator, validate, register);
router.post('/login', authLimiter, loginValidator, validate, login);
router.get('/me', protect, adminOnly, getMe);
router.put('/change-password', protect, adminOnly, changePasswordValidator, validate, changePassword);

module.exports = router;
