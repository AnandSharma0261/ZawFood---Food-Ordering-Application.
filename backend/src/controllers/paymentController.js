const User = require('../models/User');

// @desc    Get all payment methods for user
// @route   GET /api/payment-methods
// @access  Private (All authenticated users)
exports.getPaymentMethods = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      count: user.paymentMethods.length,
      data: user.paymentMethods
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching payment methods',
      error: error.message
    });
  }
};

// @desc    Add payment method
// @route   POST /api/payment-methods
// @access  Private (Admin only)
exports.addPaymentMethod = async (req, res) => {
  try {
    const { type, details, isDefault } = req.body;

    const user = await User.findById(req.user.id);

    // If this is set as default, unset other default payment methods
    if (isDefault) {
      user.paymentMethods.forEach(pm => {
        pm.isDefault = false;
      });
    }

    // Add new payment method
    user.paymentMethods.push({
      type,
      details,
      isDefault: isDefault || user.paymentMethods.length === 0 // First payment method is default
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'Payment method added successfully',
      data: user.paymentMethods
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding payment method',
      error: error.message
    });
  }
};

// @desc    Update payment method
// @route   PUT /api/payment-methods/:id
// @access  Private (Admin only)
exports.updatePaymentMethod = async (req, res) => {
  try {
    const { type, details, isDefault } = req.body;
    const user = await User.findById(req.user.id);

    const paymentMethod = user.paymentMethods.id(req.params.id);

    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        message: 'Payment method not found'
      });
    }

    // If this is set as default, unset other default payment methods
    if (isDefault) {
      user.paymentMethods.forEach(pm => {
        pm.isDefault = false;
      });
    }

    // Update payment method
    if (type) paymentMethod.type = type;
    if (details) paymentMethod.details = { ...paymentMethod.details, ...details };
    if (isDefault !== undefined) paymentMethod.isDefault = isDefault;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Payment method updated successfully',
      data: user.paymentMethods
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating payment method',
      error: error.message
    });
  }
};

// @desc    Delete payment method
// @route   DELETE /api/payment-methods/:id
// @access  Private (Admin only)
exports.deletePaymentMethod = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    const paymentMethod = user.paymentMethods.id(req.params.id);

    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        message: 'Payment method not found'
      });
    }

    // Remove payment method
    paymentMethod.remove();
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Payment method deleted successfully',
      data: user.paymentMethods
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting payment method',
      error: error.message
    });
  }
};
