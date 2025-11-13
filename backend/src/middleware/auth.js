const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from token
      req.user = await User.findById(decoded.id);

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        });
      }

      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error in authentication'
    });
  }
};

// Role-based access control
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route`
      });
    }
    next();
  };
};

// Location-based access control (ReBAC)
exports.checkLocationAccess = async (req, res, next) => {
  try {
    // Admin has access to all locations
    if (req.user.role === 'ADMIN') {
      return next();
    }

    // For Managers and Members, check location match
    const requestedLocation = req.params.location || req.body.location || req.query.location;

    // If no specific location requested, filter will be applied in controller
    if (!requestedLocation) {
      return next();
    }

    if (req.user.location !== requestedLocation) {
      return res.status(403).json({
        success: false,
        message: `Access denied. You can only access data for ${req.user.location}`
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error in location access control'
    });
  }
};

// Check if user can access specific resource by location
exports.checkResourceLocation = (resourceType) => {
  return async (req, res, next) => {
    try {
      // Admin has access to all resources
      if (req.user.role === 'ADMIN') {
        return next();
      }

      let resource;
      const resourceId = req.params.id;

      // Dynamically require the model based on resourceType
      const Model = require(`../models/${resourceType}`);
      resource = await Model.findById(resourceId);

      if (!resource) {
        return res.status(404).json({
          success: false,
          message: `${resourceType} not found`
        });
      }

      // Check if resource location matches user location
      if (resource.location !== req.user.location) {
        return res.status(403).json({
          success: false,
          message: `Access denied. You can only access ${resourceType.toLowerCase()}s from ${req.user.location}`
        });
      }

      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Server error in resource location check'
      });
    }
  };
};
