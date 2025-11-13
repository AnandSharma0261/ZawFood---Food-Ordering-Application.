const Restaurant = require('../models/Restaurant');

// @desc    Get all restaurants
// @route   GET /api/restaurants
// @access  Private (All roles)
exports.getRestaurants = async (req, res) => {
  try {
    let query = { isActive: true };

    // Apply location filter for non-admin users
    if (req.user.role !== 'ADMIN') {
      query.location = req.user.location;
    }

    // If location filter provided in query
    if (req.query.location) {
      if (req.user.role === 'ADMIN' || req.query.location === req.user.location) {
        query.location = req.query.location;
      } else {
        return res.status(403).json({
          success: false,
          message: `Access denied. You can only view restaurants in ${req.user.location}`
        });
      }
    }

    const restaurants = await Restaurant.find(query);

    res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching restaurants',
      error: error.message
    });
  }
};

// @desc    Get single restaurant
// @route   GET /api/restaurants/:id
// @access  Private (All roles)
exports.getRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    // Check location access for non-admin users
    if (req.user.role !== 'ADMIN' && restaurant.location !== req.user.location) {
      return res.status(403).json({
        success: false,
        message: `Access denied. You can only view restaurants in ${req.user.location}`
      });
    }

    res.status(200).json({
      success: true,
      data: restaurant
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching restaurant',
      error: error.message
    });
  }
};

// @desc    Get restaurant menu
// @route   GET /api/restaurants/:id/menu
// @access  Private (All roles)
exports.getRestaurantMenu = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    // Check location access for non-admin users
    if (req.user.role !== 'ADMIN' && restaurant.location !== req.user.location) {
      return res.status(403).json({
        success: false,
        message: `Access denied. You can only view menus from ${req.user.location}`
      });
    }

    // Filter only available items
    const availableMenu = restaurant.menu.filter(item => item.isAvailable);

    res.status(200).json({
      success: true,
      restaurantName: restaurant.name,
      count: availableMenu.length,
      data: availableMenu
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching menu',
      error: error.message
    });
  }
};

// @desc    Create restaurant (Admin only - for testing)
// @route   POST /api/restaurants
// @access  Private (Admin)
exports.createRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.create(req.body);

    res.status(201).json({
      success: true,
      data: restaurant
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating restaurant',
      error: error.message
    });
  }
};
