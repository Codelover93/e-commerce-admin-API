const express = require('express');
const {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  updatePaymentStatus,
  getOrderStats,
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { validateObjectId } = require('../validators/commonValidator');
const {
  updateOrderStatusValidator,
  updatePaymentStatusValidator,
  orderQueryValidator,
} = require('../validators/orderValidator');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/', orderQueryValidator, validate, getAllOrders);
router.get('/stats/summary', getOrderStats);
router.get('/:id', validateObjectId('id'), validate, getOrderById);
router.patch('/:id/status', [...validateObjectId('id'), ...updateOrderStatusValidator], validate, updateOrderStatus);
router.patch('/:id/payment', [...validateObjectId('id'), ...updatePaymentStatusValidator], validate, updatePaymentStatus);

module.exports = router;
