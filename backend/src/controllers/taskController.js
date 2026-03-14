const { Op } = require('sequelize');
const Task = require('../models/Task');
const User = require('../models/User');
const { apiResponse } = require('../utils/helpers');
const logger = require('../utils/logger');

/**
 * GET /api/v1/tasks
 * Users see only their tasks; admins see all.
 */
const getTasks = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, priority, search } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (req.user.role !== 'admin') where.userId = req.user.id;
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (search) where.title = { [Op.iLike]: `%${search}%` };

    const { count, rows } = await Task.findAndCountAll({
      where,
      include: req.user.role === 'admin'
        ? [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }]
        : [],
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    return apiResponse(res, 200, true, 'Tasks fetched', rows, {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / parseInt(limit)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/tasks/summary
 */
const getTaskSummary = async (req, res, next) => {
  try {
    const where = {};
    if (req.user.role !== 'admin') where.userId = req.user.id;

    const [total, grouped] = await Promise.all([
      Task.count({ where }),
      Task.findAll({
        attributes: ['status', [Task.sequelize.fn('COUNT', Task.sequelize.col('id')), 'count']],
        where,
        group: ['status'],
        raw: true,
      }),
    ]);

    const byStatus = { todo: 0, in_progress: 0, done: 0 };
    grouped.forEach(({ status, count }) => {
      byStatus[status] = Number(count);
    });

    return apiResponse(res, 200, true, 'Task summary fetched', {
      total,
      byStatus,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/tasks/:id
 */
const getTask = async (req, res, next) => {
  try {
    const where = { id: req.params.id };
    if (req.user.role !== 'admin') where.userId = req.user.id;

    const task = await Task.findOne({ where });
    if (!task) return apiResponse(res, 404, false, 'Task not found');

    return apiResponse(res, 200, true, 'Task fetched', task);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/tasks
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    const task = await Task.create({
      title, description, status, priority, dueDate,
      userId: req.user.id,
    });

    logger.info(`Task created: ${task.id} by user: ${req.user.id}`);
    return apiResponse(res, 201, true, 'Task created', task);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/tasks/:id
 */
const updateTask = async (req, res, next) => {
  try {
    const where = { id: req.params.id };
    if (req.user.role !== 'admin') where.userId = req.user.id;

    const task = await Task.findOne({ where });
    if (!task) return apiResponse(res, 404, false, 'Task not found');

    const { title, description, status, priority, dueDate } = req.body;
    await task.update({ title, description, status, priority, dueDate });

    logger.info(`Task updated: ${task.id}`);
    return apiResponse(res, 200, true, 'Task updated', task);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/tasks/:id
 */
const deleteTask = async (req, res, next) => {
  try {
    const where = { id: req.params.id };
    if (req.user.role !== 'admin') where.userId = req.user.id;

    const task = await Task.findOne({ where });
    if (!task) return apiResponse(res, 404, false, 'Task not found');

    await task.destroy();
    logger.info(`Task deleted: ${req.params.id}`);
    return apiResponse(res, 200, true, 'Task deleted');
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, getTaskSummary, getTask, createTask, updateTask, deleteTask };
