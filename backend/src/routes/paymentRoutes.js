const express = require('express');
const {
  getPaymentMethods,
  addPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

router.route('/')
  .get(getPaymentMethods)
  .post(authorize('ADMIN'), addPaymentMethod);

router.route('/:id')
  .put(authorize('ADMIN'), updatePaymentMethod)
  .delete(authorize('ADMIN'), deletePaymentMethod);

module.exports = router;
