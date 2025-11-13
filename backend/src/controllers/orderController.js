const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const User = require('../models/User');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Admin, Manager, Member)
exports.createOrder = async (req, res) => {
  try {
    const { restaurantId, items, deliveryAddress, paymentMethodId } = req.body;

    // Get restaurant
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    // Check location access
    if (req.user.role !== 'ADMIN' && restaurant.location !== req.user.location) {
      return res.status(403).json({
        success: false,
        message: `You can only order from restaurants in ${req.user.location}`
      });
    }

    // Get user with payment methods
    const user = await User.findById(req.user.id);

    // Find payment method
    const paymentMethod = user.paymentMethods.id(paymentMethodId);
    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        message: 'Payment method not found'
      });
    }

    // Calculate total and prepare order items
    let totalAmount = 0;
    const orderItems = items.map(item => {
      const menuItem = restaurant.menu.id(item.menuItemId);
      if (!menuItem) {
        throw new Error(`Menu item ${item.menuItemId} not found`);
      }

      const itemTotal = menuItem.price * item.quantity;
      totalAmount += itemTotal;

      return {
        menuItem: {
          name: menuItem.name,
          price: menuItem.price,
          category: menuItem.category
        },
        quantity: item.quantity,
        price: itemTotal
      };
    });

    // Create order
    const order = await Order.create({
      user: req.user.id,
      restaurant: restaurantId,
      items: orderItems,
      totalAmount,
      paymentMethod: {
        type: paymentMethod.type,
        details: paymentMethod.details
      },
      location: restaurant.location,
      deliveryAddress: deliveryAddress || 'Default Address',
      paymentStatus: 'completed',
      status: 'confirmed'
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('user', 'name email')
      .populate('restaurant', 'name address cuisine');

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: populatedOrder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating order',
      error: error.message
    });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private (Admin, Manager, Member)
exports.getOrders = async (req, res) => {
  try {
    let query = {};

    // Role-based filtering
    if (req.user.role === 'MEMBER') {
      // Members can only see their own orders
      query.user = req.user.id;
    } else if (req.user.role === 'MANAGER') {
      // Managers can see all orders from their location
      query.location = req.user.location;
    }
    // Admin can see all orders (no filter)

    const orders = await Order.find(query)
      .populate('user', 'name email location role')
      .populate('restaurant', 'name address cuisine')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private (Admin, Manager, Member)
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email location role')
      .populate('restaurant', 'name address cuisine');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check access permissions
    if (req.user.role === 'MEMBER') {
      // Members can only view their own orders
      if (order.user._id.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to view this order'
        });
      }
    } else if (req.user.role === 'MANAGER') {
      // Managers can only view orders from their location
      if (order.location !== req.user.location) {
        return res.status(403).json({
          success: false,
          message: `You can only view orders from ${req.user.location}`
        });
      }
    }
    // Admin can view all orders

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching order',
      error: error.message
    });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private (Admin, Manager only)
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if order is already cancelled or delivered
    if (order.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Order is already cancelled'
      });
    }

    if (order.status === 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel delivered order'
      });
    }

    // Check location access for Manager
    if (req.user.role === 'MANAGER' && order.location !== req.user.location) {
      return res.status(403).json({
        success: false,
        message: `You can only cancel orders from ${req.user.location}`
      });
    }

    // Update order
    order.status = 'cancelled';
    order.paymentStatus = 'refunded';
    order.cancelledBy = req.user.id;
    order.cancelledAt = Date.now();
    order.cancellationReason = req.body.reason || 'Cancelled by staff';

    await order.save();

    const updatedOrder = await Order.findById(order._id)
      .populate('user', 'name email')
      .populate('restaurant', 'name address')
      .populate('cancelledBy', 'name role');

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully',
      data: updatedOrder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error cancelling order',
      error: error.message
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Admin, Manager)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check location access for Manager
    if (req.user.role === 'MANAGER' && order.location !== req.user.location) {
      return res.status(403).json({
        success: false,
        message: `You can only update orders from ${req.user.location}`
      });
    }

    order.status = status;
    await order.save();

    res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating order status',
      error: error.message
    });
  }
};
