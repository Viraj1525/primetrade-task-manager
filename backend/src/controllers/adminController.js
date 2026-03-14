const User = require('../models/User');
const Task = require('../models/Task');
const { apiResponse } = require('../utils/helpers');

/**
 * GET /api/v1/admin/users
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await User.findAndCountAll({
      attributes: { exclude: ['password'] },
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    return apiResponse(res, 200, true, 'Users fetched', rows, {
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/admin/users/:id/toggle
 */
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return apiResponse(res, 404, false, 'User not found');

    await user.update({ isActive: !user.isActive });
    return apiResponse(res, 200, true, `User ${user.isActive ? 'activated' : 'deactivated'}`, {
      id: user.id,
      isActive: user.isActive,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/admin/stats
 */
const getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalTasks, tasksByStatus] = await Promise.all([
      User.count(),
      Task.count(),
      Task.findAll({
        attributes: ['status', [Task.sequelize.fn('COUNT', Task.sequelize.col('id')), 'count']],
        group: ['status'],
        raw: true,
      }),
    ]);

    return apiResponse(res, 200, true, 'Stats fetched', {
      totalUsers,
      totalTasks,
      tasksByStatus,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, toggleUserStatus, getStats };
