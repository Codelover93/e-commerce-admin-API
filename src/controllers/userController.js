const User = require('../models/User');
const Order = require('../models/Order');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, role, isActive, sortBy = 'createdAt', order = 'desc' } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const sortOrder = order === 'asc' ? 1 : -1;

    const [users, total] = await Promise.all([
      User.find(filter).sort({ [sortBy]: sortOrder }).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    return successResponse(res, 200, 'Users fetched.', {
      users,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/users/:id
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return errorResponse(res, 404, 'User not found.');

    const orderStats = await Order.aggregate([
      { $match: { user: user._id } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' },
        },
      },
    ]);

    return successResponse(res, 200, 'User fetched.', {
      user,
      orderStats: orderStats[0] || { totalOrders: 0, totalSpent: 0 },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/users/:id/toggle
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return errorResponse(res, 404, 'User not found.');

    if (user._id.equals(req.user._id)) {
      return errorResponse(res, 400, 'You cannot deactivate your own account.');
    }

    user.isActive = !user.isActive;
    await user.save();

    return successResponse(res, 200, `User ${user.isActive ? 'activated' : 'deactivated'}.`, {
      user: { id: user._id, name: user.name, email: user.email, isActive: user.isActive },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/users/:id
const updateUser = async (req, res, next) => {
  try {
    const { password, ...updateData } = req.body;

    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!user) return errorResponse(res, 404, 'User not found.');
    return successResponse(res, 200, 'User updated.', { user });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return errorResponse(res, 404, 'User not found.');

    if (user._id.equals(req.user._id)) {
      return errorResponse(res, 400, 'You cannot delete your own account.');
    }

    await user.deleteOne();
    return successResponse(res, 200, 'User deleted.');
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/users/:id/orders
const getUserOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.params.id);
    if (!user) return errorResponse(res, 404, 'User not found.');

    const [orders, total] = await Promise.all([
      Order.find({ user: req.params.id }).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Order.countDocuments({ user: req.params.id }),
    ]);

    return successResponse(res, 200, 'User orders fetched.', {
      orders,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUserById, toggleUserStatus, updateUser, deleteUser, getUserOrders };
