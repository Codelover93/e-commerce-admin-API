const Order = require('../models/Order');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const VALID_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'returned'],
  delivered: ['returned'],
  cancelled: [],
  returned: [],
};

// GET /api/admin/orders
const getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, orderStatus, paymentStatus, search, startDate, endDate, sortBy = 'createdAt', order = 'desc' } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (orderStatus) filter.orderStatus = orderStatus;
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    if (search) filter.orderNumber = { $regex: search, $options: 'i' };
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const sortOrder = order === 'asc' ? 1 : -1;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name email')
        .populate('items.product', 'name sku')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(Number(limit)),
      Order.countDocuments(filter),
    ]);

    return successResponse(res, 200, 'Orders fetched.', {
      orders,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.product', 'name sku images');

    if (!order) return errorResponse(res, 404, 'Order not found.');
    return successResponse(res, 200, 'Order fetched.', { order });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) return errorResponse(res, 404, 'Order not found.');

    const allowedNext = VALID_TRANSITIONS[order.orderStatus];
    if (!allowedNext.includes(status)) {
      return errorResponse(res, 400, `Cannot transition from '${order.orderStatus}' to '${status}'.`);
    }

    order.orderStatus = status;
    order.statusHistory.push({ status, note });
    await order.save();

    return successResponse(res, 200, 'Order status updated.', { order });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/orders/:id/payment
const updatePaymentStatus = async (req, res, next) => {
  try {
    const { paymentStatus } = req.body;
    const allowed = ['pending', 'paid', 'failed', 'refunded'];

    if (!allowed.includes(paymentStatus)) {
      return errorResponse(res, 400, 'Invalid payment status.');
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus },
      { new: true }
    ).populate('user', 'name email');

    if (!order) return errorResponse(res, 404, 'Order not found.');
    return successResponse(res, 200, 'Payment status updated.', { order });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/orders/stats/summary
const getOrderStats = async (req, res, next) => {
  try {
    const stats = await Order.aggregate([
      {
        $group: {
          _id: '$orderStatus',
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
    ]);

    const totalRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    return successResponse(res, 200, 'Order stats fetched.', {
      byStatus: stats,
      totalRevenue: totalRevenue[0]?.total || 0,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllOrders, getOrderById, updateOrderStatus, updatePaymentStatus, getOrderStats };
