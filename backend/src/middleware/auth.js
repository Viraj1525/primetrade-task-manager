const { verifyAccessToken, apiResponse } = require('../utils/helpers');
const User = require('../models/User');
const logger = require('../utils/logger');

/**
 * Protect routes — requires valid JWT
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return apiResponse(res, 401, false, 'Access denied. No token provided.');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    const user = await User.findByPk(decoded.id);
    if (!user || !user.isActive) {
      return apiResponse(res, 401, false, 'User not found or account deactivated.');
    }

    req.user = user;
    next();
  } catch (error) {
    logger.warn(`Auth failed: ${error.message}`);
    if (error.name === 'TokenExpiredError') {
      return apiResponse(res, 401, false, 'Token expired. Please login again.');
    }
    return apiResponse(res, 401, false, 'Invalid token.');
  }
};

/**
 * Authorize specific roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return apiResponse(
        res,
        403,
        false,
        `Access denied. Required role(s): ${roles.join(', ')}`
      );
    }
    next();
  };
};

module.exports = { authenticate, authorize };
