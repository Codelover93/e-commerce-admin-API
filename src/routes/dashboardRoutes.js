const express = require('express');
const { getDashboardStats, getRevenueChart, getTopProducts } = require('../controllers/dashboardController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/stats', getDashboardStats);
router.get('/revenue-chart', getRevenueChart);
router.get('/top-products', getTopProducts);

module.exports = router;
