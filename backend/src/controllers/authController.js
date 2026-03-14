const User = require('../models/User');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  apiResponse,
} = require('../utils/helpers');
const logger = require('../utils/logger');

/**
 * POST /api/v1/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return apiResponse(res, 409, false, 'Email already registered');
    }

    const user = await User.create({ name, email, password, role: 'user' });

    const accessToken = generateAccessToken({ id: user.id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user.id });

    logger.info(`New user registered: ${email}`);
    return apiResponse(res, 201, true, 'Registration successful', {
      user: user.toSafeObject(),
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return apiResponse(res, 401, false, 'Invalid email or password');
    }

    if (!user.isActive) {
      return apiResponse(res, 403, false, 'Account has been deactivated');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return apiResponse(res, 401, false, 'Invalid email or password');
    }

    await user.update({ lastLoginAt: new Date() });

    const accessToken = generateAccessToken({ id: user.id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user.id });

    logger.info(`User logged in: ${email}`);
    return apiResponse(res, 200, true, 'Login successful', {
      user: user.toSafeObject(),
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    return apiResponse(res, 200, true, 'User profile fetched', req.user.toSafeObject());
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/auth/refresh
 */
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) return apiResponse(res, 400, false, 'Refresh token required');

    const decoded = verifyRefreshToken(token);
    const user = await User.findByPk(decoded.id);
    if (!user || !user.isActive) {
      return apiResponse(res, 401, false, 'Invalid refresh token');
    }

    const accessToken = generateAccessToken({ id: user.id, role: user.role });
    return apiResponse(res, 200, true, 'Token refreshed', { accessToken });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return apiResponse(res, 401, false, 'Invalid or expired refresh token');
    }
    next(error);
  }
};

module.exports = { register, login, getMe, refreshToken };
