const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// POST /api/admin/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return errorResponse(res, 409, 'Email already registered.');
    }

    const user = await User.create({ name, email, password, role: role || 'admin' });
    const token = generateToken(user._id);

    return successResponse(res, 201, 'Admin registered successfully.', {
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/admin/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return errorResponse(res, 401, 'Invalid email or password.');
    }

    if (!user.isActive) {
      return errorResponse(res, 403, 'Your account has been deactivated.');
    }

    const token = generateToken(user._id);

    return successResponse(res, 200, 'Login successful.', {
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/auth/me
const getMe = async (req, res, next) => {
  try {
    return successResponse(res, 200, 'Profile fetched.', { user: req.user });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/auth/change-password
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return errorResponse(res, 401, 'Current password is incorrect.');
    }

    user.password = newPassword;
    await user.save();

    return successResponse(res, 200, 'Password changed successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, changePassword };
