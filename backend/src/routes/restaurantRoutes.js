const express = require('express');
const {
  getRestaurants,
  getRestaurant,
  getRestaurantMenu,
  createRestaurant
} = require('../controllers/restaurantController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

router.route('/')
  .get(getRestaurants)
  .post(authorize('ADMIN'), createRestaurant);

router.get('/:id', getRestaurant);
router.get('/:id/menu', getRestaurantMenu);

module.exports = router;
