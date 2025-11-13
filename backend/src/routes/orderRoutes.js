const express = require('express');
const {
  createOrder,
  getOrders,
  getOrder,
  cancelOrder,
  updateOrderStatus
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

router.route('/')
  .get(getOrders)
  .post(authorize('ADMIN', 'MANAGER', 'MEMBER'), createOrder);

router.get('/:id', getOrder);

// Only Admin and Manager can cancel orders
router.put('/:id/cancel', authorize('ADMIN', 'MANAGER'), cancelOrder);

// Only Admin and Manager can update order status
router.put('/:id/status', authorize('ADMIN', 'MANAGER'), updateOrderStatus);

module.exports = router;
